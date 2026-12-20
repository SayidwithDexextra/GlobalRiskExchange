'use client';

import React from 'react';

/**
 * LiquidOrb: a 3D blob drawn only with thin horizontal scan lines. It stays
 * fixed in place while its surface keeps folding like liquid. Rendered with a
 * small WebGL fragment shader (ray-marched noise field), so it never loops.
 *
 * - Pauses when off screen or when the tab is hidden.
 * - Holds a still frame for prefers-reduced-motion.
 * - Falls back to a static CSS sphere if WebGL is unavailable.
 */

const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';

// Color is output premultiplied by alpha: iOS Safari composites WebGL canvases as
// premultiplied regardless of the context flag, which turned the gaps between lines white.
const FS = `precision highp float;
uniform vec2 R;uniform float T;uniform float D;uniform float Z;
float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float v=0.,a=.5;for(int k=0;k<3;k++){v+=a*n(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return v+.0625*.5;}
float map(vec3 p){
 float t=T*.32;
 vec3 w=vec3(fbm(p*.75+vec3(0.,t,0.)),fbm(p*.75+vec3(5.2,-t*.8,1.3)),fbm(p*.75+vec3(2.1,4.7,t*.9)))-.5;
 vec3 q=p+1.15*w;
 float d=length(p*vec3(1.,1.08,1.))-.86;
 return d+.42*(n(q*1.35+vec3(0.,0.,t*.5))-.5)+.12*(n(q*2.9-t*.3)-.5);}
vec3 nor(vec3 p){const vec2 k=vec2(1.,-1.);const float e=.006;return normalize(k.xyy*map(p+k.xyy*e)+k.yyx*map(p+k.yyx*e)+k.yxy*map(p+k.yxy*e)+k.xxx*map(p+k.xxx*e));}
void main(){
 vec2 uv=(gl_FragCoord.xy-.5*R)/R.y*Z;
 vec3 ro=vec3(0.,0.,2.7),rd=normalize(vec3(uv,-2.2));
 // bounding sphere: pixels whose ray can't reach the blob cost nothing
 float bb=dot(ro,rd),cc=dot(ro,ro)-1.3*1.3,disc=bb*bb-cc;
 if(disc<0.){gl_FragColor=vec4(0.);return;}
 float sq=sqrt(disc),tEnd=-bb+sq;
 float t=max(.4,-bb-sq),hit=0.;
 for(int i=0;i<64;i++){float d=map(ro+rd*t);if(d<.0015){hit=1.;break;}t+=d*.62;if(t>tEnd)break;}
 if(hit<.5){gl_FragColor=vec4(0.);return;}
 vec3 p=ro+rd*t,N=nor(p);
 vec3 L=normalize(vec3(-.5,.65,.6));
 float dif=max(dot(N,L),0.);
 float spec=pow(max(dot(reflect(-L,N),-rd),0.),18.);
 float ao=clamp(map(p+N*.12)/.12,0.,1.);
 float lum=clamp(.16+.84*pow(dif,1.3)*ao+.5*spec,0.,1.);
 float ph=gl_FragCoord.y/D + p.z*16. + N.y*5. + N.x*2.;
 float f=abs(fract(ph/2.1)-.5)*2.;
 float w=mix(.05,.62,lum);
 float line=1.-smoothstep(max(w-.3,0.),w+.001,f);
 float grain=h(vec3(floor(gl_FragCoord.xy/D),floor(T*20.)));
 float a=line*(.18+.82*lum);
 a*=step(.04,grain*.8+lum);
 float edge=smoothstep(.0,.3,max(dot(N,-rd),0.));
 a*=.45+.55*edge;
 a=clamp(a,0.,1.);
 gl_FragColor=vec4((vec3(.86,.9,.97)+.14*lum)*a,a);}`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s);
    return null;
  }
  return s;
}

export interface LiquidOrbProps {
  /** rendered size in CSS pixels (square) */
  size?: number;
  /** speed multiplier for the surface motion (1 = default) */
  speed?: number;
  className?: string;
  /** soft blue light behind the orb */
  halo?: boolean;
}

export function LiquidOrb({ size = 200, speed = 1, className, halo = true }: LiquidOrbProps) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const [fallback, setFallback] = React.useState(false);
  // Size and speed are read every frame, so changing them resizes the same
  // canvas instead of creating a new WebGL context.
  const sizeRef = React.useRef(size);
  const speedRef = React.useRef(speed);
  const redrawRef = React.useRef<(() => void) | null>(null);
  sizeRef.current = size;
  speedRef.current = speed;

  React.useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    let gl: WebGLRenderingContext | null = null;
    let uR: WebGLUniformLocation | null = null;
    let uT: WebGLUniformLocation | null = null;
    let uD: WebGLUniformLocation | null = null;
    let uZ: WebGLUniformLocation | null = null;
    let ready = false;
    let curSize = -1;
    let raf = 0;
    let visible = true;
    let disposed = false;
    let simTime = 3.5; // start on an interesting shape
    // Performance guard: render resolution multiplier and "still" mode for slow devices.
    let renderScale = 1;
    let still = reduce;
    let slowFrames = 0;
    const bornAt = performance.now();
    let last = performance.now();

    const setup = (): boolean => {
      gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false }) as WebGLRenderingContext | null;
      if (!gl) return false;
      if (gl.isContextLost()) return true; // wait for webglcontextrestored
      const vs = compile(gl, gl.VERTEX_SHADER, VS);
      const fs = compile(gl, gl.FRAGMENT_SHADER, FS);
      const prog = gl.createProgram();
      if (!vs || !fs || !prog) return gl.isContextLost();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return gl.isContextLost();
      gl.useProgram(prog);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'a');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      uR = gl.getUniformLocation(prog, 'R');
      uT = gl.getUniformLocation(prog, 'T');
      uD = gl.getUniformLocation(prog, 'D');
      uZ = gl.getUniformLocation(prog, 'Z');
      curSize = -1;
      ready = true;
      return true;
    };

    const fit = () => {
      if (!gl) return;
      const sz = sizeRef.current;
      const key = sz * 10 + renderScale;
      if (key === curSize) return;
      curSize = key;
      // The line pattern doesn't need full retina resolution; this keeps the GPU cost low.
      const dpr = Math.min(sz > 100 ? 1.5 : 2, window.devicePixelRatio || 1);
      const px = Math.max(16, Math.round(sz * dpr * renderScale));
      cv.width = px;
      cv.height = px;
      gl.viewport(0, 0, px, px);
      gl.uniform2f(uR, px, px);
      // Line spacing scales with the orb so small orbs still show distinct lines.
      gl.uniform1f(uD, Math.max(sz < 100 ? 0.9 : 0.5, dpr * Math.min(1, sz / 200)) * renderScale);
      // Small orbs: frame the blob tighter so it fills its box (2.5 = full view, 1.9 = close).
      gl.uniform1f(uZ, sz >= 170 ? 2.5 : sz <= 110 ? 1.9 : 1.9 + ((sz - 110) / 60) * 0.6);
    };

    const draw = () => {
      if (!gl || !ready || gl.isContextLost()) return;
      fit();
      gl.uniform1f(uT, simTime);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    // 30 fps is plenty for slow liquid motion and halves the GPU work.
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const gap = now - last;
      if (gap < 32) return;
      // If frames keep arriving very late the device can't keep up: hold a still frame.
      if (now - bornAt > 2000) slowFrames = gap > 120 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
      if (slowFrames >= 8) {
        still = true;
        stop();
        return;
      }
      const dt = Math.min(0.1, gap / 1000);
      last = now;
      simTime += dt * speedRef.current;
      draw();
    };

    const start = () => {
      if (still || raf || !visible || document.hidden || disposed) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    let losses = 0;
    const onLost = (e: Event) => {
      ready = false;
      stop();
      losses += 1;
      // Lost twice: the device is struggling, so show the static orb instead.
      if (losses >= 2) {
        setFallback(true);
        return;
      }
      e.preventDefault(); // allow the browser to restore it once
    };
    const onRestored = () => {
      if (disposed) return;
      if (!setup()) {
        setFallback(true);
        return;
      }
      draw();
      start();
    };
    cv.addEventListener('webglcontextlost', onLost);
    cv.addEventListener('webglcontextrestored', onRestored);

    if (!setup()) {
      setFallback(true);
      return () => {
        cv.removeEventListener('webglcontextlost', onLost);
        cv.removeEventListener('webglcontextrestored', onRestored);
      };
    }
    redrawRef.current = draw;

    // Software WebGL (no GPU) can't run this shader smoothly: show a still frame.
    // getContext returns the context created in setup().
    const g = cv.getContext('webgl') as WebGLRenderingContext;
    const dbg = g.getExtension('WEBGL_debug_renderer_info');
    const renderer = dbg ? String(g.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : '';
    if (/swiftshader|llvmpipe|software|basic render/i.test(renderer)) still = true;

    // Time one synced frame; scale resolution down (or go still) if it's slow.
    const timeFrame = () => {
      const px = new Uint8Array(4);
      const t0 = performance.now();
      draw();
      g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px);
      return performance.now() - t0;
    };
    if (!still) {
      let ms = Math.min(timeFrame(), timeFrame());
      if (ms > 12) {
        renderScale = Math.max(0.5, Math.sqrt(12 / ms));
        ms = timeFrame();
        if (ms > 28) still = true;
      }
    }
    draw();
    start();

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
      else stop();
    });
    io.observe(cv);
    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', onVis);

    return () => {
      disposed = true;
      redrawRef.current = null;
      stop();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      cv.removeEventListener('webglcontextlost', onLost);
      cv.removeEventListener('webglcontextrestored', onRestored);
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, []);

  React.useEffect(() => {
    redrawRef.current?.();
  }, [size]);

  return (
    <span data-liquid-orb=""
      className={className}
      style={{ position: 'relative', display: 'inline-block', width: size, height: size, flex: 'none' }}
      aria-hidden="true"
    >
      {halo ? (
        <span
          style={{
            position: 'absolute',
            inset: '18%',
            borderRadius: '50%',
            background: 'radial-gradient(closest-side, rgba(74,158,255,0.10), transparent)',
            filter: 'blur(14px)',
          }}
        />
      ) : null}
      {fallback ? (
        <span
          style={{
            position: 'absolute',
            inset: '12%',
            borderRadius: '50%',
            background:
              'repeating-linear-gradient(0deg, rgba(230,236,248,0.85) 0 1px, transparent 1px 3px), radial-gradient(circle at 35% 30%, rgba(255,255,255,0.35), transparent 65%)',
            WebkitMaskImage: 'radial-gradient(circle, #000 60%, transparent 72%)',
            maskImage: 'radial-gradient(circle, #000 60%, transparent 72%)',
          }}
        />
      ) : (
        <canvas ref={canvasRef} style={{ position: 'relative', width: size, height: size, display: 'block' }} />
      )}
    </span>
  );
}

export default LiquidOrb;
