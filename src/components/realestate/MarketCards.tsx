'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { RE_SERIES } from '@/lib/realEstateSeries';

const APP_TRADE = 'https://dexetera.xyz/new-market';

type Pt = { date: string; value: number };

function latest(id: string) {
  const s = RE_SERIES[id];
  return s[s.length - 1];
}
/** Change vs the same month a year earlier (12 points back), in percent. */
export function yoy(id: string) {
  const s = RE_SERIES[id];
  const a = s[s.length - 13] ?? s[0];
  const b = s[s.length - 1];
  return ((b.value - a.value) / a.value) * 100;
}
function monthLabel(d: string) {
  const [y, m] = d.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, 15)).toLocaleString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
}

export function Spark({ data, w = 220, h = 54, stroke = '#111', fill = 'rgba(0,0,0,.08)', sw = 1.6 }: { data: Pt[]; w?: number; h?: number; stroke?: string; fill?: string; sw?: number }) {
  const vals = data.map((d) => d.value);
  const lo = Math.min(...vals);
  const hi = Math.max(...vals);
  const pts = vals.map((v, i) => [(i / (vals.length - 1)) * w, h - 4 - ((v - lo) / (hi - lo || 1)) * (h - 8)]);
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden>
      <path d={`${line} L${w},${h} L0,${h} Z`} fill={fill} />
      <path d={line} fill="none" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}


/* Shared trading layer: a full-bleed line chart behind the card's copy, plus a
   bottom bar with % change by range and Long / Short buttons. */
const RANGES: [string, number][] = [['1M', 1], ['6M', 6], ['1Y', 12], ['MAX', 0]];
function sliceFor(id: string, back: number) {
  const s = RE_SERIES[id];
  return back === 0 ? s : s.slice(Math.max(0, s.length - 1 - back));
}
function pctFor(id: string, back: number) {
  const d = sliceFor(id, back);
  return ((d[d.length - 1].value - d[0].value) / d[0].value) * 100;
}
type Tone = { line: string; ink: string; bar: string; border: string };
const DRAW_MS = 4200, HOLD_MS = 2600;
const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
function shortMonth(d: string) {
  const [y, m] = d.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, 15)).toLocaleString('en-US', { month: 'short', year: '2-digit', timeZone: 'UTC' }).replace(' ', " '");
}
/** Plays the real series back on a loop: the line streams in point by point,
    a head dot carries the date and value, then it holds and replays. */
function MarketLayer({ id, tone, fmt, top = 120, bottom = 306 }: { id: string; tone: Tone; fmt: (v: number) => string; top?: number; bottom?: number }) {
  const [r, setR] = useState(2);
  const [t, setT] = useState(0); // 0..1 playback progress
  const gid = useId().replace(/:/g, '');
  const ref = useRef<SVGSVGElement>(null);
  const back = RANGES[r][1];
  const data = sliceFor(id, back === 1 ? 3 : back); // 1M still draws the last quarter so the line has shape
  const vals = data.map((d) => d.value);

  useEffect(() => {
    let raf = 0, start = performance.now(), visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    if (ref.current) io.observe(ref.current);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { setT(1); return () => io.disconnect(); }
    const loop = (now: number) => {
      const el = now - start;
      if (el > DRAW_MS + HOLD_MS) start = now;
      if (visible) setT(Math.min(1, (now - start) / DRAW_MS));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [r]);

  const lo = Math.min(...vals), hi = Math.max(...vals);
  const W = 580, h = bottom - top;
  const pts = vals.map((v, i) => [(i / (vals.length - 1)) * W, top + h - ((v - lo) / (hi - lo || 1)) * h]);
  const pos = ease(t) * (vals.length - 1);
  const k = Math.floor(pos), f = pos - k;
  const a = pts[k], b = pts[Math.min(k + 1, pts.length - 1)];
  const head = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  const headV = vals[k] + (vals[Math.min(k + 1, vals.length - 1)] - vals[k]) * f;
  const shown = [...pts.slice(0, k + 1), head];
  const line = shown.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  const headDate = data[Math.min(Math.round(pos), data.length - 1)].date;
  const lblLeft = Math.min(Math.max(head[0], 40), W - 60);
  const stop = (e: React.MouseEvent) => {
    if ((e.currentTarget as HTMLElement).closest('.rx-car__card:not(.is-active)')) e.preventDefault();
  };
  return (
    <>
      <svg ref={ref} className="mk__chart" viewBox={`0 0 ${W} 362`} preserveAspectRatio="none" aria-hidden>
        <defs>
          <linearGradient id={`g${gid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={tone.line} stopOpacity=".28" />
            <stop offset="1" stopColor={tone.line} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={`${line} L${head[0].toFixed(1)},${bottom + 4} L0,${bottom + 4} Z`} fill={`url(#g${gid})`} />
        <line x1={head[0]} x2={head[0]} y1={top - 10} y2={bottom + 4} stroke={tone.line} strokeOpacity=".35" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
        <path d={line} fill="none" stroke={tone.line} strokeWidth="2.2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
      <span className="mk__head" style={{ left: head[0], top: head[1], background: tone.line, color: tone.line }} />
      <span className="mk__tip" style={{ left: lblLeft, top: Math.max(head[1] - 34, 38), color: tone.ink, background: tone.bar, borderColor: tone.border }}>
        <b>{fmt(headV)}</b> {shortMonth(headDate)}
      </span>
      <div className="mk__trade" style={{ color: tone.ink, background: tone.bar, borderTop: `1px solid ${tone.border}` }}>
        <div className="mk__ranges" role="tablist" aria-label="Change over time">
          {RANGES.map(([lab, bk], idx) => {
            const full = pctFor(id, bk);
            // The selected range counts up with the playback; the others show their final value.
            const v = idx === r ? ((headV - vals[0]) / vals[0]) * 100 * (back === 1 ? 0 : 1) + (back === 1 ? full * t : 0) : full;
            return (
              <button key={lab} type="button" role="tab" aria-selected={idx === r} className={`mk__rg${idx === r ? ' is-on' : ''}`} style={idx === r ? { borderColor: tone.border } : undefined} onClick={(e) => { e.stopPropagation(); setR(idx); }}>
                <i>{lab}</i>
                <b className={v >= 0 ? 'mk__up' : 'mk__dn'}>{v >= 0 ? '+' : '−'}{Math.abs(v).toFixed(1)}%</b>
              </button>
            );
          })}
        </div>
        <div className="mk__ls">
          <a href={APP_TRADE} className="mk__long" onClick={stop}>Long</a>
          <a href={APP_TRADE} className="mk__short" onClick={stop}>Short</a>
        </div>
      </div>
    </>
  );
}

const fmt0 = (n: number) => Math.round(n).toLocaleString('en-US');

/* 1. Miami home prices: cream editorial */
function CardMiami() {
  const p = latest('MIXRSA');
  return (
    <div className="mk mk--cream">
      <div className="mk__bar"><span>markets</span><b>MIAMI·HOMES</b><span>long ↗</span></div>
      <div className="mk__title">MIAMI</div>
      <img className="mk__img" src="/real-estate/villa.webp" alt="" />
      <div className="mk__l">S&amp;P Case-Shiller<br />FL-Miami Home Price Index<br /><br />Source: FRED · {monthLabel(p.date)}</div>
      <div className="mk__r"><span className="mk__num">{p.value.toFixed(2)}</span></div>
      <MarketLayer id="MIXRSA" fmt={(v) => v.toFixed(1)} tone={{ line: "#8a5a2b", ink: "#15110d", bar: "rgba(234,223,206,.92)", border: "rgba(21,17,13,.22)" }} />
    </div>
  );
}

/* 2. Miami-Dade active listings: espresso bold */
function CardListings() {
  const p = latest('ACTLISCOU12086');
  return (
    <div className="mk mk--espresso">
      <div className="mk__bar"><span>dexetera / markets</span><b>LISTINGS·MIA</b><span>create ↗</span></div>
      <div className="mk__title">Active<br />Listings</div>
      <div className="mk__meta">Homes for sale in Miami-Dade County.<br />Realtor.com via FRED, {monthLabel(p.date)}.</div>
      <div className="mk__big"><span className="mk__num">{fmt0(p.value)}</span></div>
      <div className="mk__tiles">
        <div className="mk__tile"><img src="/real-estate/keys.webp" alt="" /><i>01 · INVENTORY</i></div>
        <div className="mk__tile"><img src="/real-estate/condos-poster.webp" alt="" /><i>02 · CONDOS</i></div>
        <div className="mk__tile"><img src="/real-estate/deco.webp" alt="" /><i>03 · SOUTH BEACH</i></div>
      </div>
      <MarketLayer id="ACTLISCOU12086" fmt={(v) => fmt0(v)} top={100} bottom={240} tone={{ line: "#e9c88a", ink: "#f1e9de", bar: "rgba(29,22,18,.88)", border: "rgba(241,233,222,.18)" }} />
    </div>
  );
}

/* 3. Miami ÷ New York: split city */
function CardRatio() {
  const p = latest('RATIO');
  return (
    <div className="mk mk--split">
      <div className="mk__bar" style={{ color: '#fff' }}><span>formula market</span><b>MIA ÷ NYC</b><span>A ÷ B</span></div>
      <div className="mk__half" style={{ left: 0 }}><img src="/real-estate/deco.webp" alt="" /></div>
      <div className="mk__half" style={{ right: 0 }}><img src="/real-estate/nyc-poster.webp" alt="" /></div>
      <div className="mk__city" style={{ left: 20 }}>Miami</div>
      <div className="mk__city" style={{ right: 20 }}>New York</div>
      <div className="mk__div"><div><span className="mk__num">{p.value.toFixed(3)}</span><small>Case-Shiller ratio</small><small>{monthLabel(p.date)}</small></div></div>
      <MarketLayer id="RATIO" fmt={(v) => v.toFixed(3)} top={70} bottom={260} tone={{ line: "#ffffff", ink: "#ffffff", bar: "rgba(10,10,11,.62)", border: "rgba(255,255,255,.2)" }} />
    </div>
  );
}

/* 4. 30-year mortgage rate: sage */
function CardMortgage() {
  const p = latest('MORTGAGE30US');
  const d = new Date(p.date + 'T12:00:00Z').toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  return (
    <div className="mk mk--sage">
      <img className="mk__img" src="/real-estate/porch.webp" alt="" />
      <div className="mk__bar" style={{ left: '46%' }}><span>rates</span><b>30Y·FIXED</b></div>
      <div className="mk__right">
        <div className="mk__k">30-year fixed mortgage rate</div>
        <span className="mk__num">{p.value.toFixed(2)}%</span>
        <div style={{ fontSize: 10, opacity: 0.75 }}>Freddie Mac PMMS via FRED · {d}</div>
      </div>
      <MarketLayer id="MORTGAGE30US" fmt={(v) => v.toFixed(2) + "%"} top={150} tone={{ line: "#17210f", ink: "#17210f", bar: "rgba(201,211,191,.9)", border: "rgba(23,33,15,.25)" }} />
    </div>
  );
}

/* 5. Housing starts: orange brutalist */
function CardStarts() {
  const p = latest('HOUST');
  return (
    <div className="mk mk--orange">
      <div className="mk__bar"><span>build</span><b>US·STARTS</b><span>market ↗</span></div>
      <div className="mk__title">Housing<br />Starts</div>
      <img className="mk__img" src="/real-estate/frame.webp" alt="" />
      <div className="mk__big"><span className="mk__num">{(p.value / 1000).toFixed(2)}M</span><small>New homes started, annual rate. Census via FRED, {monthLabel(p.date)}</small></div>
      <MarketLayer id="HOUST" fmt={(v) => (v / 1000).toFixed(2) + "M"} top={140} bottom={290} tone={{ line: "#110904", ink: "#110904", bar: "rgba(255,91,31,.9)", border: "rgba(17,9,4,.25)" }} />
    </div>
  );
}

/* 6. Miami-Dade median list price: night luxe */
function CardMedian() {
  const p = latest('MEDLISPRI12086');
  return (
    <div className="mk mk--night">
      <img className="mk__img" src="/real-estate/condo.webp" alt="" />
      <div className="mk__bar" style={{ color: '#f6efe3' }}><span>residences</span><b>MEDIAN·LIST</b><span>long ↗</span></div>
      <div className="mk__copy">
        <div className="mk__k">Miami-Dade median list price</div>
        <span className="mk__num">${fmt0(p.value)}</span>
        
        <p style={{ marginTop: 8 }}>Realtor.com via FRED, {monthLabel(p.date)}. One number, tradable long or short.</p>
      </div>
      <MarketLayer id="MEDLISPRI12086" fmt={(v) => "$" + Math.round(v / 1000) + "K"} top={60} bottom={250} tone={{ line: "#e9c88a", ink: "#f6efe3", bar: "rgba(5,7,12,.72)", border: "rgba(233,200,138,.25)" }} />
    </div>
  );
}

export const HERO_MARKETS = [
  { key: 'miami', label: 'Miami home prices', video: 'miami-night', Card: CardMiami },
  { key: 'listings', label: 'Miami-Dade active listings', video: 'condos', Card: CardListings },
  { key: 'ratio', label: 'Miami ÷ New York', video: 'nyc', Card: CardRatio },
  { key: 'mortgage', label: '30-year mortgage rate', video: 'suburbs', Card: CardMortgage },
  { key: 'starts', label: 'U.S. housing starts', video: 'construction', Card: CardStarts },
  { key: 'median', label: 'Miami-Dade median list price', video: 'coast', Card: CardMedian },
];
