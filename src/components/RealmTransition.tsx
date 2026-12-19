'use client';

/* "Entering another realm" transition between dexetera.org and /real-estate.
   Any same-site link to /real-estate plays the IN sequence: the current page
   pushes forward and blurs, a warp field of light streaks accelerates out of
   the center, a portal ring opens onto Miami at night and swallows the screen,
   then the new page arrives through it. Links marked data-realm="out" on the
   real-estate page play the reverse on the way back. Mounted once in the root
   layout so it survives the client-side route change. */

import { useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';

const TARGET = '/real-estate';
type Dir = 'in' | 'out';

const CSS = `
html.rt-busy body > *:not(.rt) { transition: transform 1.25s cubic-bezier(.7,0,.25,1), filter 1.25s ease, opacity 1.25s ease; }
html.rt-leave-in body > *:not(.rt) { transform: scale(1.18); filter: blur(14px) brightness(.35) saturate(1.4); opacity: .0; transform-origin: 50% 40vh; }
html.rt-leave-out body > *:not(.rt) { transform: scale(.82); filter: blur(12px) brightness(.3); opacity: 0; transform-origin: 50% 40vh; }
.rt { position: fixed; inset: 0; z-index: 2147483000; pointer-events: all; overflow: hidden; }
.rt canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.rt__veil { position: absolute; inset: 0; background: radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 0%, rgba(0,0,0,.65) 70%); opacity: 0; transition: opacity .9s ease; }
.rt__portal { position: absolute; left: 50%; top: 50%; width: 40vmax; height: 40vmax; margin: -20vmax 0 0 -20vmax; border-radius: 50%; overflow: hidden; transform: scale(0); background: #000;
  box-shadow: 0 0 0 2px rgba(255,236,200,.9), 0 0 40px 10px rgba(233,200,138,.75), 0 0 140px 50px rgba(233,200,138,.35), inset 0 0 80px 30px rgba(0,0,0,.85);
  transition: transform 1.25s cubic-bezier(.75,0,.2,1); }
.rt__portal img { position: absolute; inset: -10%; width: 120%; height: 120%; object-fit: cover; transform: scale(1.9); transition: transform 1.6s cubic-bezier(.2,.8,.2,1), filter 1.6s; filter: saturate(1.3) brightness(1.05); }
.rt.is-open .rt__portal { transform: scale(4.2); }
.rt.is-open .rt__portal img { transform: scale(1); }
.rt__title { position: absolute; left: 0; right: 0; top: 50%; transform: translateY(-50%); text-align: center; color: #fff; font: 300 clamp(14px, 1.4vw, 18px)/1 var(--font-manrope), system-ui, sans-serif; letter-spacing: .2em; text-transform: uppercase; opacity: 0; transition: opacity .6s ease, letter-spacing 2.2s cubic-bezier(.2,.8,.2,1); text-shadow: 0 0 20px rgba(0,0,0,.8); }
.rt__title small { display: block; margin-top: 14px; font-size: .7em; letter-spacing: .5em; opacity: .7; }
.rt.is-title .rt__title { opacity: 1; letter-spacing: .9em; }
.rt__flash { position: absolute; inset: 0; background: radial-gradient(circle at 50% 50%, #fff8e8 0%, rgba(255,240,210,.6) 35%, rgba(255,240,210,0) 70%); opacity: 0; transition: opacity .5s ease; }
.rt.is-flash .rt__flash { opacity: 1; }
.rt.is-done { transition: opacity 1.1s ease; opacity: 0; }
.rt.is-done .rt__portal img { transform: scale(1.35); filter: blur(6px) brightness(1.4); }
.rt.is-out .rt__portal { background: radial-gradient(circle at 50% 40%, #2a2a2a, #0a0a0b 70%); box-shadow: 0 0 0 2px rgba(190,255,215,.9), 0 0 40px 10px rgba(74,222,128,.6), 0 0 140px 50px rgba(74,222,128,.28), inset 0 0 80px 30px rgba(0,0,0,.85); }
@media (prefers-reduced-motion: reduce) { .rt { display: none; } }
`;

function ensureStyle() {
  if (document.getElementById('rt-style')) return;
  const s = document.createElement('style');
  s.id = 'rt-style';
  s.textContent = CSS;
  document.head.appendChild(s);
}

/** Warp-speed light field. speed() returns the current speed (0..1+). */
function startWarp(canvas: HTMLCanvasElement, dir: Dir, speed: () => number) {
  const ctx = canvas.getContext('2d')!;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  let W = 0, H = 0;
  const resize = () => {
    W = canvas.width = Math.floor(window.innerWidth * dpr);
    H = canvas.height = Math.floor(window.innerHeight * dpr);
  };
  resize();
  const N = 900;
  const stars = Array.from({ length: N }, () => ({ x: (Math.random() - 0.5) * 2, y: (Math.random() - 0.5) * 2, z: Math.random(), pz: 0, hue: Math.random() }));
  stars.forEach((s) => (s.pz = s.z));
  let raf = 0;
  let alive = true;
  const tick = () => {
    if (!alive) return;
    const v = speed();
    ctx.fillStyle = `rgba(0,0,0,${0.32 - Math.min(0.24, v * 0.2)})`;
    ctx.fillRect(0, 0, W, H);
    const cx = W / 2, cy = H / 2, f = Math.max(W, H) * 0.5;
    ctx.lineCap = 'round';
    for (const s of stars) {
      s.pz = s.z;
      s.z -= (dir === 'in' ? 1 : -1) * (0.002 + v * 0.045);
      if (s.z <= 0.01 || s.z > 1) {
        s.x = (Math.random() - 0.5) * 2; s.y = (Math.random() - 0.5) * 2;
        s.z = dir === 'in' ? 1 : 0.02; s.pz = s.z; continue;
      }
      const x = cx + (s.x / s.z) * f * 0.35, y = cy + (s.y / s.z) * f * 0.35;
      const px = cx + (s.x / s.pz) * f * 0.35, py = cy + (s.y / s.pz) * f * 0.35;
      const a = Math.min(1, (1 - s.z) * 1.4);
      const gold = s.hue < 0.35;
      ctx.strokeStyle = dir === 'out'
        ? (gold ? `rgba(134,239,172,${a})` : `rgba(235,255,245,${a})`)
        : (gold ? `rgba(233,200,138,${a})` : `rgba(255,250,240,${a})`);
      ctx.lineWidth = (1 - s.z) * 3 * dpr;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke();
    }
    raf = requestAnimationFrame(tick);
  };
  ctx.fillStyle = 'rgba(0,0,0,0)';
  tick();
  window.addEventListener('resize', resize);
  return () => { alive = false; cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
}

export function RealmTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const pending = useRef<null | { dir: Dir; finish: () => void }>(null);

  // When the route actually changes, let the overlay open onto the new page.
  useEffect(() => {
    const p = pending.current;
    if (!p) return;
    const want = p.dir === 'in' ? TARGET : '/';
    if (pathname === want) {
      // give the new page a beat to paint its first frame
      const t = setTimeout(() => p.finish(), 380);
      return () => clearTimeout(t);
    }
  }, [pathname]);

  useEffect(() => {
    if (pathname !== TARGET) router.prefetch(TARGET);
    else router.prefetch('/');
  }, [pathname, router]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const node = e.target as Element | null;
      const a = node && (node.closest ? node.closest('a') : null);
      if (!a) return;
      const tgt = a.getAttribute('target');
      if (tgt && tgt !== '_self') return;
      let url: URL;
      try { url = new URL(a.href, location.href); } catch { return; }
      if (url.origin !== location.origin) return;
      let dir: Dir | null = null;
      if (url.pathname === TARGET && location.pathname !== TARGET) dir = 'in';
      else if (a.dataset.realm === 'out' && location.pathname === TARGET) dir = 'out';
      if (!dir) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return; // plain navigation
      e.preventDefault();
      e.stopPropagation();
      run(dir, url.pathname + url.search);
    }

    function run(dir: Dir, href: string) {
      if (pending.current) return;
      ensureStyle();
      const root = document.documentElement;
      const el = document.createElement('div');
      el.className = 'rt' + (dir === 'out' ? ' is-out' : '');
      el.innerHTML = `<canvas></canvas><div class="rt__veil"></div><div class="rt__portal"><img alt="" src="${dir === 'in' ? '/real-estate/miami-night-poster.webp' : '/hero_rocks.webp'}"></div><div class="rt__flash"></div><div class="rt__title">${dir === 'in' ? 'Dexetera Real Estate<small>Entering</small>' : 'Dexetera<small>Returning</small>'}</div>`;
      document.body.appendChild(el);
      const canvas = el.querySelector('canvas') as HTMLCanvasElement;
      const t0 = performance.now();
      let leaving = false;
      let tLeave = 0;
      const speed = () => {
        const t = (performance.now() - t0) / 1000;
        if (leaving) return Math.max(0, 1.6 * (1 - (performance.now() - tLeave) / 1000));
        return Math.min(1.6, t * t * 1.1);
      };
      const stop = startWarp(canvas, dir, speed);
      root.classList.add('rt-busy');
      requestAnimationFrame(() => root.classList.add(dir === 'in' ? 'rt-leave-in' : 'rt-leave-out'));
      setTimeout(() => el.classList.add('is-title'), 250);
      setTimeout(() => { el.classList.remove('is-title'); el.classList.add('is-open'); }, 1050);
      setTimeout(() => el.classList.add('is-flash'), 1900);

      let navigated = false;
      const go = () => {
        if (navigated) return;
        navigated = true;
        try { sessionStorage.setItem('rx-arrive', dir); } catch {}
        router.push(href, { scroll: true });
      };
      setTimeout(go, 1700);

      const finish = () => {
        pending.current = null;
        window.scrollTo(0, 0);
        root.classList.remove('rt-leave-in', 'rt-leave-out');
        // the new page eases from pushed/blurred to sharp while the portal dissolves
        setTimeout(() => root.classList.remove('rt-busy'), 1400);
        leaving = true; tLeave = performance.now();
        el.classList.remove('is-flash');
        el.classList.add('is-done');
        window.dispatchEvent(new CustomEvent('rx-realm-arrived', { detail: dir }));
        setTimeout(() => { stop(); el.remove(); }, 1200);
      };
      pending.current = { dir, finish };
      // safety net: never leave the overlay stuck
      setTimeout(() => { if (pending.current) { go(); setTimeout(() => pending.current && pending.current.finish(), 1500); } }, 4500);
    }

    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [router]);

  return null;
}
