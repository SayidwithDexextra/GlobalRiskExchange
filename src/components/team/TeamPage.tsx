"use client";

// Dexetera Team page body (hero + team cards + CTA strip).
// Markup and class names are a 1:1 port of design/source/Team.dc.html.
// Styles: ./team.css (scoped under .dx-team, pixel-identical to the design).
// The site's shared header and footer render around this component (from the root layout
// or the same wrapper the Contact and Whitepaper pages use). Do not duplicate them here.

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CAROUSEL as TEAM, FOUNDERS, type TeamLink } from "./teamData";

import "./team.css";
import "./route.css";

function SocialIcon({ kind }: { kind: TeamLink["kind"] }) {
  if (kind === "x")
    return (
      <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.78zm-1.08 16.2h1.7L7.4 4.73H5.58z" />
      </svg>
    );
  if (kind === "crunchbase")
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M21.6 0H2.4A2.41 2.41 0 0 0 0 2.4v19.2A2.41 2.41 0 0 0 2.4 24h19.2a2.41 2.41 0 0 0 2.4-2.4V2.4A2.41 2.41 0 0 0 21.6 0zM7.045 14.465A2.11 2.11 0 0 0 9.84 13.42h1.66a3.69 3.69 0 1 1 0-1.75H9.84a2.11 2.11 0 1 0-2.795 2.795zm11.345.845a3.55 3.55 0 0 1-1.06.63 3.68 3.68 0 0 1-3.39-.38v.38h-1.51V5.37h1.5v4.11a3.74 3.74 0 0 1 1.8-.63H16a3.67 3.67 0 0 1 2.39 6.46zm-.223-2.766a2.104 2.104 0 1 1-4.207 0 2.104 2.104 0 0 1 4.207 0z" />
      </svg>
    );
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.06c.53-1 1.83-2.06 3.77-2.06 4.03 0 4.77 2.65 4.77 6.1V21h-4v-5.1c0-1.22-.02-2.78-1.7-2.78-1.7 0-1.96 1.33-1.96 2.7V21h-4z" />
    </svg>
  );
}

const SECONDS_PER_CARD = 4.5; // time for each person to travel one card-width, so also how often the bio changes
const COPIES = 5;

function TeamCarousel() {
  const N = TEAM.length;
  const items = Array.from({ length: COPIES * N }, (_, i) => TEAM[i % N]);
  const vpRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [stopped, setStopped] = useState(false);
  const st = useRef({ pos: N, paused: false, stopped: false, active: 0, jump: null as null | { from: number; to: number; t0: number } });

  const goTo = (member: number) => {
    const s = st.current;
    s.stopped = true;
    setStopped(true);
    const base = Math.round(s.pos);
    let d = (((member - base) % N) + N) % N;
    if (d > N / 2) d -= N;
    s.jump = { from: s.pos, to: base + d, t0: performance.now() };
  };

  useEffect(() => {
    const vp = vpRef.current;
    if (!vp) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, cw = 224, P = 244, raf = 0, last = performance.now();

    const measure = () => {
      W = vp.clientWidth;
      cw = W < 560 ? 150 : W < 900 ? 188 : 224;
      const gap = W < 560 ? 12 : 20;
      P = cw + gap;
      vp.style.setProperty("--cw", cw + "px");
      vp.style.setProperty("--ch", Math.round(cw * 1.3) + "px");
    };

    const frame = (now: number) => {
      const s = st.current;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (s.jump) {
        const k = Math.min(1, (now - s.jump.t0) / 750);
        const e = 1 - Math.pow(1 - k, 3);
        s.pos = s.jump.from + (s.jump.to - s.jump.from) * e;
        if (k >= 1) s.jump = null;
      } else if (!s.paused && !s.stopped && !reduce) {
        s.pos += dt / SECONDS_PER_CARD;
      }
      if (s.pos >= 2 * N) s.pos -= N;
      if (s.pos < N) s.pos += N;

      for (let i = 0; i < items.length; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;
        const d = i - s.pos, ad = Math.abs(d);
        let t = 1 - Math.min(ad, 1);
        t = t * t * (3 - 2 * t);
        const x = W / 2 - cw / 2 + d * P;
        const y = Math.min(ad, 3.4) * 18 - t * 6;
        el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${(0.84 + 0.16 * t).toFixed(3)})`;
        el.style.zIndex = String(Math.round(20 - ad * 3));
        el.style.setProperty("--t", t.toFixed(3));
        el.style.visibility = ad * P > W / 2 + cw ? "hidden" : "visible";
      }

      const r = Math.round(s.pos);
      if (Math.abs(s.pos - r) < 0.3) {
        const m = ((r % N) + N) % N;
        if (m !== s.active) { s.active = m; setActive(m); }
      }
      raf = requestAnimationFrame(frame);
    };

    measure();
    addEventListener("resize", measure);
    raf = requestAnimationFrame(frame);
    vp.classList.add("ready");
    return () => { removeEventListener("resize", measure); cancelAnimationFrame(raf); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const p = TEAM[active];
  const words = p.bio.split(" ");

  return (
    <div className="tc">
      <div
        className="tc-vp"
        ref={vpRef}
        onMouseEnter={() => { st.current.paused = true; }}
        onMouseLeave={() => { st.current.paused = false; }}
        role="group"
        aria-label="Dexetera team"
      >
        {items.map((m, i) => (
          <div
            className="tc-card"
            key={i}
            ref={(el) => { cardRefs.current[i] = el; }}
            onClick={() => goTo(i % N)}
            aria-hidden={i < N * 2 || i >= N * 3}
          >
            {m.photo ? (
              <img src={m.cardPhoto ?? m.photo} alt={`Photo of ${m.name}`} draggable={false} />
            ) : (
              <span className="pc-mono" aria-hidden="true">{m.initials}</span>
            )}
            <div className="tc-label">
              <b>{m.name}</b>
              <span>{m.role}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="tc-dots" role="tablist" aria-label="Choose a team member">
        {TEAM.map((m, k) => (
          <button
            key={m.name}
            type="button"
            role="tab"
            aria-selected={k === active}
            aria-label={m.name}
            className={k === active ? "on" : ""}
            onClick={() => goTo(k)}
          />
        ))}
      </div>

      <div className={stopped ? "tc-play show" : "tc-play"}>
        <button type="button" onClick={() => { st.current.stopped = false; setStopped(false); }}>
          <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor" aria-hidden="true"><path d="M2 1l7 4-7 4z" /></svg>
          Resume scrolling
        </button>
      </div>

      <div className="tc-desc" aria-live="polite">
        <div className="tc-desc-in" key={active}>
          <span className="role"><i aria-hidden="true" />{p.role}</span>
          <h2 className="tc-name"><span>{p.name}</span></h2>
          <p className="tc-bio">
            {words.map((w, k) => (
              <span key={k} style={{ animationDelay: `${180 + k * 16}ms` }}>{w} </span>
            ))}
          </p>
          <div className="tc-foot" style={{ animationDelay: `${300 + words.length * 16}ms` }}>
            <div className="tags">
              {p.tags.map((tg) => <span className="tag" key={tg}>{tg}</span>)}
            </div>
            <div className="soc">
              {p.links.map((l) => (
                <a key={l.href} href={l.href} aria-label={l.label} target="_blank" rel="noopener noreferrer">
                  <SocialIcon kind={l.kind} />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TeamPage() {
  const heroRef = useRef<HTMLElement>(null);
  const rockL = useRef<HTMLDivElement>(null);
  const rockR = useRef<HTMLDivElement>(null);

  // Rock sizing + scroll parallax, ported 1:1 from the inline script in Team.dc.html.
  useEffect(() => {
    const hero = heroRef.current, L = rockL.current, R = rockR.current;
    if (!hero || !L || !R) return;
    const Li = L.firstElementChild as HTMLElement, Ri = R.firstElementChild as HTMLElement;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const size = () => {
      const w = innerWidth, D = w > 1024, T = w > 768;
      const dashW = D ? Math.min(880, w * 0.72) : T ? w * 0.86 : w - 32;
      const m = (w - dashW) / 2, ov = T ? 70 : 20;
      const sc = Math.max((m + ov) / 515, D ? 0 : (w * 0.22) / 515);
      L.style.width = (530 * sc).toFixed(1) + "px";
      R.style.width = (m + ov + 10 * sc).toFixed(1) + "px";
      L.style.height = R.style.height = (1080 * sc).toFixed(1) + "px";
      const bs = (1920 * sc).toFixed(1) + "px " + (1080 * sc).toFixed(1) + "px";
      Li.style.backgroundSize = Ri.style.backgroundSize = bs;
      Ri.style.backgroundPosition = (-1300 * sc).toFixed(1) + "px 0px";
    };
    const onScroll = () => {
      if (reduce || innerWidth <= 768) { L.style.transform = R.style.transform = ""; return; }
      const p = Math.min(1, Math.max(0, scrollY / (innerHeight * 0.8))), s2 = 1 + 0.12 * p;
      L.style.transform = `translateX(${(-28 * p).toFixed(2)}%) scale(${s2})`;
      R.style.transform = `translateX(${(28 * p).toFixed(2)}%) scale(${s2})`;
    };
    const onResize = () => { size(); onScroll(); };

    addEventListener("resize", onResize);
    addEventListener("scroll", onScroll, { passive: true });
    size(); onScroll();
    let raf = 0;
    if (reduce) hero.classList.add("in");
    else raf = requestAnimationFrame(() => { raf = requestAnimationFrame(() => hero.classList.add("in")); });

    return () => {
      removeEventListener("resize", onResize);
      removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="dx-team" style={{ ["--rocks" as string]: "url('/assets/hero_rocks.webp')" }}>
      <section className="hero compact" id="top" ref={heroRef}>
        <div className="rock l" ref={rockL}><i /></div>
        <div className="rock r" ref={rockR}><i /></div>
        <div className="grain" />
        <div className="hero-in">
          <span className="chip"><i />Team</span>
          <h1>The people building Dexetera.</h1>
          <p className="lede">A small team shipping a live exchange for real-world markets.</p>
        </div>
      </section>

      <div className="wrap">
        <section className="tsec">
          <div className="fo" aria-label="Founders">
            {FOUNDERS.map((m) => (
              <article className="fo-card" key={m.name}>
                {m.photo && <img src={m.photo} alt={`Photo of ${m.name}`} draggable={false} />}
                <div className="fo-body">
                  <span className="role"><i aria-hidden="true" />{m.role}</span>
                  <h2>{m.name}</h2>
                  <p>{m.bio}</p>
                  <div className="tc-foot">
                    <div className="tags">{m.tags.map((tg) => <span className="tag" key={tg}>{tg}</span>)}</div>
                    <div className="soc">
                      {m.links.map((l) => (
                        <a key={l.href} href={l.href} aria-label={l.label} target="_blank" rel="noopener noreferrer"><SocialIcon kind={l.kind} /></a>
                      ))}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="fo" aria-label="Team, advisors and investors">
            {TEAM.map((m) => (
              <article className="fo-card" key={m.name}>
                {m.photo && <img src={m.photo} alt={`Photo of ${m.name}`} draggable={false} />}
                <div className="fo-body">
                  <span className="role"><i aria-hidden="true" />{m.role}</span>
                  <h2>{m.name}</h2>
                  <p>{m.bio}</p>
                  <div className="tc-foot">
                    <div className="tags">{m.tags.map((tg) => <span className="tag" key={tg}>{tg}</span>)}</div>
                    <div className="soc">
                      {m.links.map((l) => (
                        <a key={l.href} href={l.href} aria-label={l.label} target="_blank" rel="noopener noreferrer"><SocialIcon kind={l.kind} /></a>
                      ))}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="strip">
            <div>
              <h3>Want to build with us?</h3>
              <p>Market creators, market makers and builders welcome.</p>
            </div>
            <div className="acts">
              <Link className="btn btn-p" href="/contact">Get in touch</Link>
              <Link className="btn btn-s" href="/whitepaper">Read the whitepaper</Link>
            </div>
          </div>
        </section>
      </div>
      <footer>
        <div className="ft">
          <div>
            <a className="brand" href="/"><img src="/dexetera-logo.svg" alt="Dexetera logo" /><span>DEXETERA</span></a>
            <p>The marketplace for risk. Create a futures market on any number you can measure.</p>
          </div>
          <div><h5>Product</h5><a href="/#markets">Markets</a><a href="https://dexetera.xyz">Launch app</a><a href="https://dexetera.xyz/new-market">Create a market</a></div>
          <div><h5>Learn</h5><a href="/#how">How it works</a><a href="/inside-look">Inside Look</a><a href="/whitepaper">Whitepaper</a></div>
          <div><h5>Company</h5><a href="#top">Team</a><a href="/contact">Contact</a><a href="https://x.com/dexeteralabs">X / Twitter</a><a href="mailto:admin@dexetera.xyz">admin@dexetera.xyz</a></div>
        </div>
        <div className="fb"><span>© 2026 Dexetera</span><span>Settled by public data</span></div>
      </footer>
    </div>
  );
}
