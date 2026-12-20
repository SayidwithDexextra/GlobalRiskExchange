'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { APP_CREATE, APP_EXPLORE } from './RealEstateTop';

/* ---------------- Everything a market needs ---------------- */
const FEATS = [
  { h: 'Any public source', p: 'Point a market at FRED, the Census Bureau, BLS or any public page that reports the number.', img: 'ca-build.webp',
    vis: <div>{['FRED', 'FHFA', 'Census', 'BLS', 'Realtor.com', 'Freddie Mac'].map((c, i) => <span key={c} className={`rx-chip${i % 3 === 1 ? '' : ' rx-chip--ghost'}`}>{c}</span>)}</div> },
  { h: 'Formula markets', p: 'Combine up to 12 inputs. California against New York, permits against jobs, prices against building costs, anything you can write.', img: 'ny-brownstones.webp',
    vis: <div style={{ fontFamily: 'var(--rx-mono)', fontSize: 30, letterSpacing: '-0.02em' }}>A <span style={{ color: 'var(--rx-gold)' }}>÷</span> B</div> },
  { h: 'Settled by public data', p: 'When a market ends, the number is read from its source and checked by an optimistic oracle anyone can dispute.', img: 'construction-poster.webp',
    vis: <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><span style={{ width: 34, height: 34, borderRadius: 99, background: 'var(--rx-green)', color: '#04210f', display: 'grid', placeItems: 'center', fontWeight: 700 }}>✓</span><span style={{ fontSize: 13 }}>Settled on the published value</span></div> },
  { h: 'Creators earn', p: 'Whoever creates a market earns a share of the small fee on every trade in it.', img: 'ca-homes.webp',
    vis: <div style={{ fontFamily: 'var(--rx-mono)', fontSize: 13, display: 'grid', gap: 6 }}><span className="rx-chip">Your market</span><span style={{ color: 'var(--rx-green)' }}>+ share of every trade fee</span></div> },
];

export function RxBuilt() {
  const row = useRef<HTMLDivElement>(null);
  const nudge = (d: number) => row.current?.scrollBy({ left: d * (row.current.clientWidth / 2), behavior: 'smooth' });
  return (
    <section className="rx-light rx-built">
      <div className="rx-wrap">
        <div className="rx-built__head rx-rv">
          <h2 className="rx-display">Everything a market needs, built in</h2>
          <p>Sources, formulas, settlement and creator earnings come with every market, so you can go from an idea about housing to a market people can trade.</p>
        </div>
        <div className="rx-built__row" ref={row}>
          {FEATS.map((f) => (
            <a key={f.h} href={APP_CREATE} className="rx-feat rx-rv">
              <img className="rx-feat__bg" src={`/real-estate/${f.img}`} alt="" loading="lazy" />
              <div className="rx-feat__t"><h3>{f.h}</h3><p>{f.p}</p></div>
              <div className="rx-feat__vis">{f.vis}</div>
              <div className="rx-feat__go"><ArrowRight size={22} /></div>
            </a>
          ))}
        </div>
        <div className="rx-built__nav">
          <button className="rx-circ" aria-label="Previous" onClick={() => nudge(-1)}><ChevronLeft size={16} /></button>
          <button className="rx-circ" aria-label="Next" onClick={() => nudge(1)}><ChevronRight size={16} /></button>
        </div>
      </div>
    </section>
  );
}

/* ---------------- AI section ---------------- */
const PROMPTS = [
  { q: 'California vs New York building permits', out: ['A = California permits', 'B = New York permits', 'A ÷ B', 'Source: Census via FRED', 'Settles annually'] },
  { q: 'Will mortgage rates fall below 6%?', out: ['30Y fixed rate', 'Source: Freddie Mac', 'Weekly print', 'Long / Short'] },
  { q: 'Construction jobs in California', out: ['Construction employment', 'Source: BLS via FRED', 'Annual average', 'State level'] },
];

function PromptDemo() {
  const [k, setK] = useState(0);
  const [typed, setTyped] = useState('');
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const p = PROMPTS[k];
    let i = 0;
    setTyped(''); setShown(0);
    const timers: ReturnType<typeof setTimeout>[] = [];
    const type = () => {
      i++;
      setTyped(p.q.slice(0, i));
      if (i < p.q.length) timers.push(setTimeout(type, 45));
      else p.out.forEach((_, j) => timers.push(setTimeout(() => setShown(j + 1), 500 + j * 320)));
    };
    timers.push(setTimeout(type, 500));
    timers.push(setTimeout(() => setK((x) => (x + 1) % PROMPTS.length), 500 + p.q.length * 45 + 500 + p.out.length * 320 + 2200));
    return () => timers.forEach(clearTimeout);
  }, [k]);
  return (
    <>
      <div className="rx-prompt"><span style={{ opacity: 0.6 }}>✦</span><span>{typed}<span className="rx-prompt__caret" /></span></div>
      <div className="rx-prompt__out">{PROMPTS[k].out.map((o, j) => <span key={o} className={j < shown ? 'is-in' : ''}>{o}</span>)}</div>
    </>
  );
}

const IDEAS: [string, string][] = [
  ['California permits', 'ca-build.webp'], ['New York permits', 'frame.webp'], ['CA ÷ NY permits', 'ny-brownstones.webp'],
  ['Construction jobs', 'construction-poster.webp'], ['California home prices', 'ca-homes.webp'], ['30Y mortgage rate', 'porch.webp'],
  ['New York home prices', 'ny-brownstones.webp'], ['Building costs', 'frame.webp'], ['Office vacancy', 'nyc-poster.webp'],
  ['Suburban prices', 'suburbs-poster.webp'], ['Rent index', 'condo.webp'], ['New construction', 'ca-build.webp'],
];

export function RxAI() {
  return (
    <section className="rx-ai">
      <div className="rx-wrap" style={{ textAlign: 'center' }}>
        <svg className="rx-ai__icon" width="24" height="20" viewBox="0 0 24 20" aria-hidden><circle cx="8" cy="8" r="7" fill="#000" /><circle cx="19" cy="13" r="4.5" fill="#000" /></svg>
        <h2 className="rx-sec-h rx-display rx-rv" style={{ maxWidth: '16ch', margin: '0 auto' }}>Launching a market has never been easier with AI</h2>
        <p className="rx-sec-sub rx-rv">No finance degree required.</p>
        <div className="rx-ai__cards">
          <div className="rx-ai__card rx-rv">
            <div className="rx-ai__vis"><PromptDemo /></div>
            <h4>Dexetera AI Builder</h4>
            <p>Describe the number. AI finds the source, writes the formula and sets the rules.</p>
            <a href={APP_CREATE}>Build with AI →</a>
          </div>
          <div className="rx-ai__card rx-rv">
            <div className="rx-ai__vis">
              <div className="rx-ideas">
                {[...IDEAS, ...IDEAS].map(([t, img], i) => <div key={i}><img src={`/real-estate/${img}`} alt="" loading="lazy" /><b>{t}</b></div>)}
              </div>
            </div>
            <h4>Market ideas</h4>
            <p>Dozens of real estate markets mapped, from state building permits to construction jobs.</p>
            <a href="#made" onClick={(e) => { e.preventDefault(); document.getElementById('made')?.scrollIntoView({ behavior: 'smooth' }); }}>Browse market ideas →</a>
          </div>
        </div>
        <div className="rx-ai__foot">From an idea to a market in one conversation.</div>
      </div>
    </section>
  );
}

/* ---------------- Find the number ---------------- */
const INDEXES: [string, string][] = [
  ['California building permits', 'Census'], ['New York building permits', 'Census'], ['U.S. housing starts', 'Census'],
  ['California construction jobs', 'BLS'], ['New York construction jobs', 'BLS'], ['Construction material costs', 'BLS PPI'],
  ['California home price index', 'FHFA'], ['New York home price index', 'FHFA'], ['U.S. national home price index', 'Case-Shiller'],
  ['30-year fixed mortgage rate', 'Freddie Mac'], ['15-year fixed mortgage rate', 'Freddie Mac'], ['New home sales', 'Census'],
  ['Rental vacancy rate', 'Census'], ['Homeownership rate', 'Census'], ['Rent of primary residence', 'BLS CPI'],
  ["Owners' equivalent rent", 'BLS CPI'], ['Household insurance prices', 'BLS CPI'], ['California ÷ New York permits', 'Formula'],
  ['Home prices ÷ building costs', 'Formula'],
];

export function RxFind() {
  const [q, setQ] = useState('');
  const [focus, setFocus] = useState(false);
  const [sel, setSel] = useState(0);
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    const r = t ? INDEXES.filter(([a, b]) => (a + ' ' + b).toLowerCase().includes(t)) : INDEXES.slice(0, 6);
    return r.slice(0, 6);
  }, [q]);
  const go = () => { window.location.href = APP_CREATE; };
  return (
    <section className="rx-find">
      <div className="rx-wrap">
        <h2 className="rx-display rx-rv">Find the number you want to trade</h2>
        <div className="rx-search rx-rv">
          <form className="rx-search__box" onSubmit={(e) => { e.preventDefault(); go(); }}>
            <Search size={20} />
            <input
              value={q}
              placeholder="Try “permits”, “rent” or “mortgage”"
              onChange={(e) => { setQ(e.target.value); setSel(0); }}
              onFocus={() => setFocus(true)}
              onBlur={() => setTimeout(() => setFocus(false), 150)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(list.length - 1, s + 1)); }
                if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); }
              }}
              aria-label="Search housing numbers"
            />
            <button type="submit" aria-label="Create this market" style={{ background: 'none', border: 0, cursor: 'pointer', display: 'grid' }}><ArrowRight size={20} /></button>
          </form>
          {focus && list.length > 0 && (
            <div className="rx-search__list" role="listbox">
              {list.map(([a, b], k) => (
                <div key={a} role="option" aria-selected={k === sel} className={`rx-search__it${k === sel ? ' is-on' : ''}`} onMouseDown={go} onMouseEnter={() => setSel(k)}>
                  <span>{a}</span><small>{b} · Create market →</small>
                </div>
              ))}
            </div>
          )}
        </div>
        <p className="rx-find__note">Already know your source? <a href={APP_CREATE}>Create your market directly</a></p>
      </div>
    </section>
  );
}

/* ---------------- Faces ---------------- */
export function RxFaces() {
  const roles = ['Homeowner', 'Renter', 'Developer', 'Agent', 'Trader'];
  return (
    <section className="rx-faces">
      <div className="rx-wrap">
        <div className="rx-faces__row rx-rv">
          {roles.map((r, i) => <div className="rx-face" key={r}><img src={`/real-estate/face${i + 1}.webp`} alt="" /><span>{r}</span></div>)}
        </div>
        <h2 className="rx-display rx-rv">Built for everyone who lives with housing risk</h2>
      </div>
    </section>
  );
}

/* ---------------- Tunnel of market ideas ---------------- */
const TILES: { t: string; img?: string; v?: string; s?: string }[] = [
  { t: 'California permits', img: 'ca-build.webp', v: '102,163' }, { t: 'Rent of primary residence', s: 'BLS CPI · monthly' },
  { t: 'CA ÷ NY permits', img: 'ny-brownstones.webp', v: '2.67' }, { t: 'New York permits', img: 'frame.webp', v: '38,266' },
  { t: 'Building costs', s: 'BLS PPI · monthly' }, { t: 'California home prices', img: 'ca-homes.webp' },
  { t: '30Y mortgage rate', img: 'porch.webp', v: '7.15%' }, { t: 'Construction jobs', s: 'BLS · monthly' },
  { t: 'Housing starts', img: 'construction-poster.webp' }, { t: 'New York home prices', img: 'ny-brownstones.webp' },
  { t: 'Office vacancy', img: 'nyc-poster.webp' }, { t: 'Homeownership rate', s: 'Census · quarterly' },
  { t: 'New construction', img: 'ca-build.webp' }, { t: 'Suburban home prices', img: 'suburbs-poster.webp' },
  { t: 'Rental vacancy rate', s: 'Census · quarterly' }, { t: 'Condo inventory', img: 'condo.webp' },
];
function Tile({ x }: { x: (typeof TILES)[number] }) {
  if (!x.img) return <div className="rx-tile rx-tile--txt"><b>{x.t}</b><span>{x.s}</span></div>;
  return <div className="rx-tile"><img src={`/real-estate/${x.img}`} alt="" loading="lazy" /><b>{x.t}</b>{x.v && <i>{x.v}</i>}</div>;
}
function Strip({ off }: { off: number }) {
  const seq = [...TILES.slice(off), ...TILES.slice(0, off)];
  return <div className="rx-tunnel__strip">{[...seq, ...seq].map((x, i) => <Tile key={i} x={x} />)}</div>;
}
export function RxTunnel() {
  return (
    <section className="rx-tunnel" id="made" aria-label="Real estate markets waiting to be made">
      <div className="rx-tunnel__wall" aria-hidden>
        <div className="rx-tunnel__plane rx-tunnel__plane--l"><Strip off={0} /><Strip off={5} /><Strip off={10} /></div>
        <div className="rx-tunnel__plane rx-tunnel__plane--r"><Strip off={3} /><Strip off={8} /><Strip off={13} /></div>
      </div>
      <div className="rx-tunnel__col" aria-hidden>{[...TILES, ...TILES].filter((x) => x.img).map((x, i) => <Tile key={i} x={x} />)}</div>
      <div className="rx-tunnel__fog" />
      <div className="rx-tunnel__h"><div>Markets waiting<br />to be made</div></div>
    </section>
  );
}

/* ---------------- Accordions ---------------- */
const FAQ: [string, string][] = [
  ['What is a real estate market on Dexetera?', 'A futures market on one housing number, such as a state’s building permits or home price index or the 30-year mortgage rate. You go long if you think the number will rise and short if you think it will fall. When the market ends, it settles on the value its public source reports.'],
  ['Do I need to own property?', 'No. You trade the number, not a house. Nothing is bought, sold or rented.'],
  ['Who can create a market?', 'Anyone. Pick the number, point to the public source that reports it, set the end date and launch. Dexetera’s AI helps find sources and write the rules.'],
  ['How does a market settle?', 'At the end date the value is read from the source named in the market and archived. The result goes on-chain through UMA’s optimistic oracle, where anyone can dispute a wrong answer during a challenge window.'],
  ['Can I combine two numbers?', 'Yes. Formula markets combine up to 12 inputs with +, −, ×, ÷ and more. California permits divided by New York permits is one formula market.'],
  ['Can it protect my home or my project?', 'A city-wide index tracks the market, not your specific property, so it will not move exactly like one home or one development. How useful a market is as protection depends on how closely your exposure follows its index.'],
  ['What does it cost?', 'A small fee on every trade. Part of it goes to the person who created the market.'],
];
const STEPS: [string, string][] = [
  ['Pick a number', 'A price index, a rate, a count of permits, or a formula that combines several.'],
  ['Point to its source', 'Any public page that publishes the number. AI suggests sources and checks the value.'],
  ['Set the rules', 'Name the market, choose the end date and how it settles. Everything is written into the market.'],
  ['Launch and trade', 'Your market is open to anyone to go long or short, and you earn a share of every trade fee.'],
];
const WHO: [string, string][] = [
  ['Homeowners', 'Most of your wealth sits in one market. Take a view on where that market goes.'],
  ['Renters', 'Rent rises or it doesn’t. Trade the index that tracks it.'],
  ['Developers and builders', 'Starts, permits and building costs drive your margins. Each one can be a market.'],
  ['Agents and brokers', 'Inventory and list prices are your weather. Put a number on your read of them.'],
  ['Lenders', 'Rates move your pipeline. Trade where the 30-year prints next.'],
  ['Traders', 'Trade a thesis about housing, not another token.'],
];

export function RxAccordions({ open, setOpen }: { open: string | null; setOpen: (v: string | null) => void }) {
  const [q, setQ] = useState<number | null>(0);
  const item = (id: string, title: string, body: React.ReactNode) => (
    <div className={`rx-acc__item${open === id ? ' is-open' : ''}`} id={id}>
      <button className="rx-acc__head" aria-expanded={open === id} onClick={() => setOpen(open === id ? null : id)}>
        <h3 className="rx-display">{title}</h3><span className="rx-acc__plus" />
      </button>
      <div className="rx-acc__body"><div><div className="rx-acc__inner">{body}</div></div></div>
    </div>
  );
  return (
    <section className="rx-acc">
      <div className="rx-wrap">
        {item('how', 'How to create a real estate market',
          <div className="rx-steps">{STEPS.map(([h, p], i) => <div key={h}><b>0{i + 1}</b><h4>{h}</h4><p>{p}</p></div>)}</div>)}
        {item('faq', 'Frequently asked questions',
          <div>{FAQ.map(([a, b], i) => (
            <div className="rx-faq__q" key={a}>
              <button onClick={() => setQ(q === i ? null : i)} aria-expanded={q === i}><span>{a}</span><span>{q === i ? '−' : '+'}</span></button>
              {q === i && <p>{b}</p>}
            </div>
          ))}</div>)}
        {item('who', 'Who it’s for',
          <div className="rx-who">{WHO.map(([h, p]) => <div key={h}><h4>{h}</h4><p>{p}</p></div>)}</div>)}
      </div>
    </section>
  );
}

/* ---------------- Conversion with particle sphere ---------------- */
export function RxConversion() {
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = cv.current;
    if (!c) return;
    const ctx = c.getContext('2d')!;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let W = 0, H = 0, raf = 0, vis = false;
    const N = 1400;
    const pts = Array.from({ length: N }, (_, i) => {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const th = i * Math.PI * (3 - Math.sqrt(5));
      return [Math.cos(th) * r, y, Math.sin(th) * r];
    });
    const size = () => { W = c.width = c.offsetWidth * dpr; H = c.height = c.offsetHeight * dpr; };
    size();
    let a = 0;
    const draw = () => {
      if (!vis) return;
      a += 0.0022;
      ctx.clearRect(0, 0, W, H);
      const R = Math.min(W * 0.26, H * 0.42);
      const cx = W / 2, cy = H * 0.36;
      const ca = Math.cos(a), sa = Math.sin(a), tilt = 0.35, ct = Math.cos(tilt), st = Math.sin(tilt);
      for (const [x, y, z] of pts) {
        const x1 = x * ca - z * sa, z1 = x * sa + z * ca;
        const y2 = y * ct - z1 * st, z2 = y * st + z1 * ct;
        const k = 1.9 / (2.6 - z2);
        const px = cx + x1 * R * k, py = cy + y2 * R * k;
        const al = 0.12 + (z2 + 1) * 0.42;
        ctx.fillStyle = `rgba(255,255,255,${al})`;
        const s = (0.6 + (z2 + 1) * 0.7) * dpr;
        ctx.fillRect(px, py, s, s);
      }
      raf = requestAnimationFrame(draw);
    };
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) { cancelAnimationFrame(raf); draw(); } }, { threshold: 0 });
    io.observe(c);
    window.addEventListener('resize', size);
    return () => { io.disconnect(); cancelAnimationFrame(raf); window.removeEventListener('resize', size); };
  }, []);
  return (
    <section className="rx-conv">
      <canvas ref={cv} aria-hidden />
      <div className="rx-conv__in rx-wrap">
        <h2 className="rx-display rx-rv">Create your first real estate market today</h2>
        <p className="rx-rv">Pick a number. Name it. Launch it.</p>
        <a className="rx-btn rx-rv" href={APP_CREATE}>Create a market <span className="rx-arrow"><ArrowRight size={16} /></span></a>
      </div>
    </section>
  );
}

/* ---------------- Footer ---------------- */
export function RxFooter() {
  const cols: [string, [string, string, boolean?][]][] = [
    ['Markets', [['Home prices', '#corners'], ['Permits', '#corners'], ['Mortgage rates', '#corners'], ['Rent', '#corners'], ['Construction', '#corners'], ['State vs state', '#corners']]],
    ['App', [['Launch app', 'https://dexetera.xyz'], ['Create a market', APP_CREATE], ['Explore markets', APP_EXPLORE]]],
    ['Dexetera', [['Home', '/', true], ['Inside Look', '/inside-look'], ['Whitepaper', '/whitepaper'], ['Team', '/team'], ['Contact', '/contact']]],
    ['Follow', [['X', 'https://x.com/dexeteralabs']]],
  ];
  return (
    <footer className="rx-foot">
      <div className="rx-wrap">
        <div className="rx-foot__grid">
          <div><p className="rx-foot__big rx-display">Real estate, made tradable</p></div>
          {cols.map(([h, links]) => (
            <div key={h}>
              <h5>{h}</h5>
              <ul>{links.map(([l, href, realm]) => <li key={l}><a href={href} {...(realm ? { 'data-realm': 'out' } : {})}>{l}</a></li>)}</ul>
            </div>
          ))}
        </div>
        <div className="rx-foot__fine">
          <p>Market cards and figures show examples of markets that can be created on Dexetera. Figures are annual values for 2025 published on FRED (Federal Reserve Bank of St. Louis) as of December 19, 2026, from the U.S. Census Bureau (building permits), the Bureau of Labor Statistics (construction employment), the Federal Housing Finance Agency (home prices) and Freddie Mac (mortgage rate). Chart motion after the first draw is illustrative. Images are illustrative. Video footage from Pexels.</p>
          <span>© 2026 Dexetera</span>
        </div>
      </div>
    </footer>
  );
}

/* ---------------- Floating pill ---------------- */
export function RxPill() {
  const [on, setOn] = useState(false);
  const [hide, setHide] = useState(false);
  // Stays out of the way of the hero cards' Long / Short buttons: appears once the hero has scrolled by.
  useEffect(() => {
    const f = () => {
      const pastHero = window.scrollY > window.innerHeight * 0.9;
      setOn(pastHero);
      setHide(window.innerHeight + window.scrollY > document.body.scrollHeight - 520);
    };
    f();
    window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);
  return (
    <a className={`rx-pill${on ? ' is-in' : ''}${hide ? ' is-hide' : ''}`} href="#corners" onClick={(e) => { e.preventDefault(); document.getElementById('corners')?.scrollIntoView({ behavior: 'smooth' }); }}>
      <span className="rx-pill__tag">New</span>
      <span>Real estate markets on Dexetera</span>
      <span className="rx-pill__go">Explore →</span>
    </a>
  );
}
