'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { HERO_MARKETS } from './MarketCards';

export const APP_CREATE = 'https://dexetera.xyz/new-market';
export const APP_EXPLORE = 'https://dexetera.xyz/explore';

/* ---------------- Header ---------------- */
export function RxHeader({ onOpen }: { onOpen: (id: string) => void }) {
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const f = () => setSolid(window.scrollY > 40);
    f();
    window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);
  const jump = (id: string, open?: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    if (open) onOpen(open);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  return (
    <header className={`rx-hdr${solid ? ' is-solid' : ''}`}>
      <div className="rx-hdr__in">
        <a href="/" data-realm="out" className="rx-logo" aria-label="Dexetera home">
          <img src="/assets/dexetera-logo.png" alt="" />
          <span>Dexetera <small>/ Real Estate</small></span>
        </a>
        <nav className="rx-nav" aria-label="Real estate">
          <a href="#corners" onClick={jump('corners')}>Markets</a>
          <a href="#how" onClick={jump('how', 'how')}>How it works</a>
          <a href="#faq" onClick={jump('faq', 'faq')}>FAQ</a>
        </nav>
        <div className="rx-hdr__right">
          <a href="/" data-realm="out" className="rx-hdr__back">Dexetera.org</a>
          <a href={APP_CREATE} className="rx-btn rx-btn--sm">Create a market</a>
        </div>
      </div>
    </header>
  );
}

/* ---------------- Hero ---------------- */
export function RxHero() {
  const n = HERO_MARKETS.length;
  const [active, setActive] = useState(0);
  const [entering, setEntering] = useState(true);
  const [paused, setPaused] = useState(false);
  const [small, setSmall] = useState(false);
  useEffect(() => {
    const f = () => setSmall(window.innerWidth < 760);
    f();
    window.addEventListener('resize', f);
    return () => window.removeEventListener('resize', f);
  }, []);
  const vids = useRef<(HTMLVideoElement | null)[]>([]);

  // cards fly in once the page (or the realm portal) has settled
  useEffect(() => {
    let arrived = false;
    try { arrived = !!sessionStorage.getItem('rx-arrive'); sessionStorage.removeItem('rx-arrive'); } catch {}
    const t = setTimeout(() => setEntering(false), arrived ? 700 : 250);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => setActive((a) => (a + 1) % n), 5200);
    return () => clearTimeout(t);
  }, [active, paused, n]);

  useEffect(() => {
    vids.current.forEach((v, i) => {
      if (!v) return;
      if (i === active) {
        v.preload = 'auto';
        v.currentTime = 0;
        v.play().catch(() => {});
      } else if (i === (active + 1) % n) {
        v.preload = 'auto'; // warm the next clip
      } else {
        setTimeout(() => v.pause(), 1400);
      }
    });
  }, [active, n]);

  const offsetOf = (i: number) => {
    let o = (i - active + n) % n;
    if (o > n / 2) o -= n;
    return o;
  };

  return (
    <section className="rx-hero" id="top">
      <div className="rx-hero__stage">
        <div className="rx-hero__vids" aria-hidden>
          {HERO_MARKETS.map((m, i) => (
            <video
              key={m.key}
              ref={(el) => { vids.current[i] = el; }}
              className={`rx-hero__vid${i === active ? ' is-on' : ''}`}
              src={`/real-estate/${m.video}.mp4`}
              poster={`/real-estate/${m.video}-poster.webp`}
              muted
              loop
              playsInline
              preload={i === 0 ? 'auto' : 'none'}
              autoPlay={i === 0}
            />
          ))}
        </div>
        <div className="rx-hero__shade" />
        <div className="rx-hero__copy rx-wrap">
          <h1 className="rx-hero__h1 rx-display">
            {['Real', 'estate,'].map((w, i) => <span key={w} className="w" style={{ animationDelay: `${0.1 + i * 0.12}s` }}>{w}&nbsp;</span>)}
            <br />
            {['made', 'tradable'].map((w, i) => <span key={w} className="w" style={{ animationDelay: `${0.34 + i * 0.12}s` }}>{w}{i === 0 ? '\u00a0' : ''}</span>)}
          </h1>
          <div className="rx-hero__cta">
            <a className="rx-btn" href={APP_CREATE}>Create a market <span className="rx-arrow"><ArrowRight size={16} /></span></a>
          </div>
          <p className="rx-hero__sub">Trade any housing number long or short. No property required.</p>
        </div>

        <div className={`rx-car${entering ? ' is-entering' : ''}`} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} aria-roledescription="carousel" aria-label="Real estate markets you can create">
          {HERO_MARKETS.map((m, i) => {
            const o = offsetOf(i);
            const a = Math.abs(o);
            const step = small ? 330 : 600;
            const sc = a === 0 ? 1 : a === 1 ? 0.88 : 0.8;
            const x = o * step - Math.sign(o) * (a > 1 ? 40 : 0);
            const y = a === 0 ? 0 : a === 1 ? 26 : 56;
            const rot = o === 0 ? 0 : Math.sign(o) * (a === 1 ? 2 : 4);
            const Card = m.Card;
            return (
              <div
                key={m.key}
                className={`rx-car__card${o === 0 ? ' is-active' : ''}`}
                style={{
                  transform: `translate3d(${x}px, ${y}px, 0) rotate(${rot}deg) scale(${sc})`,
                  opacity: a > 2 ? 0 : 1,
                  zIndex: 10 - a,
                  transitionDelay: entering ? '0s' : `${a * 0.06}s`,
                }}
                onClick={() => setActive(i)}
                role="group"
                aria-label={m.label}
              >
                <Card />
              </div>
            );
          })}
          <button className="rx-car__nav rx-car__nav--prev" aria-label="Previous market" onClick={() => setActive((a) => (a - 1 + n) % n)}><ChevronLeft size={20} /></button>
          <button className="rx-car__nav rx-car__nav--next" aria-label="Next market" onClick={() => setActive((a) => (a + 1) % n)}><ChevronRight size={20} /></button>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Stats with rolling digits ---------------- */
function Reel({ text, go, delay }: { text: string; go: boolean; delay: number }) {
  return (
    <>
      {text.split('').map((ch, i) => {
        if (!/\d/.test(ch)) return <span key={i}>{ch}</span>;
        const d = Number(ch);
        const spins = 1 + ((i * 3) % 3); // a few full turns, varied per digit
        const total = spins * 10 + d;
        const digits = Array.from({ length: total + 1 }, (_, k) => k % 10);
        return (
          <span key={i} className="rx-reel">
            <span className="rx-reel__col" style={{ transform: go ? `translateY(-${total}em)` : 'translateY(0)', transitionDelay: `${delay + i * 0.08}s` }}>
              {digits.map((x, k) => <span key={k}>{x}</span>)}
            </span>
          </span>
        );
      })}
    </>
  );
}

export function RxStats() {
  const ref = useRef<HTMLDivElement>(null);
  const [go, setGo] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setGo(true); io.disconnect(); } }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  // Annual values for 2025 from FRED (see realEstateSeries.ts): CA permits 102,163; NY permits 38,266; ratio 2.67.
  const stats = [
    { v: '102,163', pre: '', suf: '', l: 'California building permits', s: 'Census via FRED, 2025' },
    { v: '38,266', pre: '', suf: '', l: 'New York building permits', s: 'Census via FRED, 2025' },
    { v: '2.67', pre: '', suf: '×', l: 'California permits per New York permit', s: 'Census via FRED, 2025' },
  ];
  return (
    <section className="rx-stats" ref={ref}>
      <p className="rx-stats__lead">What gets built runs on numbers. Every one of them moves, and on Dexetera each one can become a market.</p>
      <div className="rx-stats__row">
        {stats.map((s, i) => (
          <div key={s.l}>
            <div className="rx-stat__v">{s.pre}<Reel text={s.v} go={go} delay={i * 0.15} />{s.suf}</div>
            <div className="rx-stat__l">{s.l}</div>
            <div className="rx-stat__s">{s.s}</div>
          </div>
        ))}
      </div>
      <div className="rx-stats__src">Source: FRED, Federal Reserve Bank of St. Louis</div>
    </section>
  );
}

/* ---------------- Every corner of real estate ---------------- */
type Slide = { tab: string; h: string; p: string; great: string; img: string; ui: React.ReactNode };

const UiTicket = ({ k, v, btn, style }: { k: string; v: string; btn: string; style: React.CSSProperties }) => (
  <div className="rx-ui" style={style}><div className="rx-ui__k">{k}</div><div className="rx-ui__v">{v}</div><div className="rx-ui__btn">{btn}</div></div>
);
const UiRows = ({ rows, style }: { rows: [string, string][]; style: React.CSSProperties }) => (
  <div className="rx-ui" style={style}>{rows.map(([a, b]) => <div className="rx-ui__row" key={a}><span>{a}</span><b style={{ fontFamily: 'var(--rx-mono)', fontWeight: 500 }}>{b}</b></div>)}</div>
);

const SLIDES: Slide[] = [
  { tab: 'Permits', h: 'Trade what gets approved', p: 'Building permits show how much new housing a state signs off on. Make a market on the annual count, state by state.', great: 'Great for: Developers · Builders · Lenders', img: 'ca-build.webp',
    ui: <><UiTicket k="California permits · Long" v="102,163" btn="Place order" style={{ left: '7%', top: '46%', width: 170 }} /><UiRows rows={[['Source', 'Census'], ['Settles', 'Annually'], ['Side', 'Long / Short']]} style={{ right: '7%', top: '52%', width: 200 }} /></> },
  { tab: 'Construction jobs', h: 'Trade the labor behind the build', p: 'Construction employment shows how many crews are working. Take a view on the annual average.', great: 'Great for: Developers · Contractors · Suppliers', img: 'frame.webp',
    ui: <UiRows rows={[['California', '893K'], ['New York', 'Create'], ['Source', 'BLS']]} style={{ right: '8%', top: '48%', width: 210 }} /> },
  { tab: 'State vs state', h: 'Trade one state against another', p: 'Formula markets divide one number by another. California permits against New York permits becomes a single number.', great: 'Great for: Developers · Investors · Traders', img: 'ny-brownstones.webp',
    ui: <UiRows rows={[['A', 'California permits'], ['B', 'New York permits'], ['Formula', 'A ÷ B']]} style={{ right: '8%', top: '50%', width: 220 }} /> },
  { tab: 'Home prices', h: 'Trade where prices go', p: "Take a view on a state's home price index, up or down, without buying or selling a house.", great: 'Great for: Homeowners · Future buyers · Traders', img: 'ca-homes.webp',
    ui: <><UiTicket k="New York home prices · Long" v="1,124" btn="Place order" style={{ left: '7%', top: '46%', width: 170 }} /><UiRows rows={[['Index', 'FHFA'], ['Settles on', 'Public data'], ['Side', 'Long / Short']]} style={{ right: '7%', top: '52%', width: 200 }} /></> },
  { tab: 'Mortgage rates', h: 'Trade the rate', p: 'The 30-year fixed rate shapes project financing and every purchase. Make a market on where it prints next.', great: 'Great for: Developers · Lenders · Buyers', img: 'porch.webp',
    ui: <UiTicket k="30Y fixed · Short" v="7.15%" btn="Trade the rate" style={{ left: '8%', top: '50%', width: 170 }} /> },
  { tab: 'Building costs', h: 'Trade the cost to build', p: 'Material prices decide what a project costs. If a public source reports it, it can settle a market.', great: 'Great for: Developers · Contractors · Suppliers', img: 'construction-poster.webp',
    ui: <UiTicket k="Building materials · Short" v="Your idea" btn="Build with AI" style={{ right: '8%', top: '48%', width: 170 }} /> },
  { tab: 'Rent', h: 'Trade rent', p: 'Rent indexes track what tenants pay. Landlords and renters sit on opposite sides of the same number.', great: 'Great for: Renters · Landlords · Property managers', img: 'condo.webp',
    ui: <UiRows rows={[['Rent index', 'BLS CPI'], ['Landlord view', 'Long'], ['Renter view', 'Short']]} style={{ left: '8%', top: '50%', width: 210 }} /> },
  { tab: 'Commercial', h: 'Trade commercial space', p: 'Vacancy, rent per square foot, cap rates. If a public source reports it, it can settle a market.', great: 'Great for: Landlords · Tenants · Analysts', img: 'nyc-poster.webp',
    ui: <UiTicket k="Office vacancy · Long" v="Your idea" btn="Build with AI" style={{ left: '8%', top: '50%', width: 170 }} /> },
];

export function RxCorners() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [vw, setVw] = useState(1280);
  const n = SLIDES.length;
  useEffect(() => {
    const f = () => setVw(window.innerWidth);
    f();
    window.addEventListener('resize', f);
    return () => window.removeEventListener('resize', f);
  }, []);
  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => setI((x) => (x + 1) % n), 6000);
    return () => clearTimeout(t);
  }, [i, paused, n]);
  const w = Math.min(786, vw * 0.82);
  const gap = 40;
  return (
    <section className="rx-light rx-corners" id="corners">
      <div className="rx-wrap rx-rv">
        <h2 className="rx-sec-h rx-display">Every corner of real estate</h2>
        <p className="rx-sec-sub">If a public source measures it, you can make a market on it.</p>
      </div>
      <div className="rx-tabs" role="tablist">
        {SLIDES.map((s, k) => (
          <button key={s.tab} role="tab" aria-selected={k === i} className={`rx-tab${k === i ? ' is-on' : ''}`} onClick={() => setI(k)}>{s.tab}</button>
        ))}
      </div>
      <div className="rx-slides">
        <div className="rx-slides__track" style={{ transform: `translateX(${-(i * (w + gap)) - w / 2}px)` }}>
          {SLIDES.map((s, k) => (
            <a key={s.tab} href={APP_CREATE} className={`rx-slide${k === i ? ' is-on' : ''}`} style={{ width: w }} onClick={(e) => { if (k !== i) { e.preventDefault(); setI(k); } }}>
              <img className="rx-slide__bg" src={`/real-estate/${s.img}`} alt="" loading="lazy" />
              <div className="rx-slide__txt"><h3>{s.h}</h3><p>{s.p}</p></div>
              <div className="rx-slide__ui">{s.ui}</div>
              <div className="rx-slide__great">{s.great}</div>
              <div className="rx-slide__go"><ArrowRight size={26} /></div>
            </a>
          ))}
        </div>
      </div>
      <div className={`rx-dots${paused ? ' is-paused' : ''}`}>
        {SLIDES.map((s, k) => <button key={s.tab + k} aria-label={s.tab} className={`rx-dot${k === i ? ' is-on' : ''}`} onClick={() => setI(k)} style={{ ['--dur' as string]: '6s' }} />)}
        <button className="rx-pause" aria-label={paused ? 'Play' : 'Pause'} onClick={() => setPaused((p) => !p)}>{paused ? <Play size={12} /> : <Pause size={12} />}</button>
      </div>
    </section>
  );
}
