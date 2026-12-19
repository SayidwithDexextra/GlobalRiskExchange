'use client';

import { RE_SERIES } from '@/lib/realEstateSeries';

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
function Chg({ v }: { v: number }) {
  const up = v >= 0;
  return (
    <span className={`mk__chg ${up ? 'mk__up' : 'mk__dn'}`}>
      {up ? '▲' : '▼'} {Math.abs(v).toFixed(1)}% y/y
    </span>
  );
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
      <div className="mk__r"><span className="mk__num">{p.value.toFixed(2)}</span><Chg v={yoy('MIXRSA')} /></div>
      <div className="mk__foot"><span>▲ Long</span><span>▼ Short</span></div>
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
      <div className="mk__big"><span className="mk__num">{fmt0(p.value)}</span><Chg v={yoy('ACTLISCOU12086')} /></div>
      <div className="mk__tiles">
        <div className="mk__tile"><img src="/real-estate/keys.webp" alt="" /><i>01 · INVENTORY</i></div>
        <div className="mk__tile"><img src="/real-estate/condos-poster.webp" alt="" /><i>02 · CONDOS</i></div>
        <div className="mk__tile"><img src="/real-estate/deco.webp" alt="" /><i>03 · SOUTH BEACH</i></div>
      </div>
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
        <div className="mk__spark"><Spark data={RE_SERIES.MORTGAGE30US} w={250} h={50} stroke="#17210f" fill="rgba(23,33,15,.1)" /></div>
      </div>
      <div className="mk__btns"><span style={{ background: '#17210f', color: '#c9d3bf' }}>Long</span><span style={{ border: '1px solid #17210f' }}>Short</span></div>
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
      <div className="mk__big"><span className="mk__num">{(p.value / 1000).toFixed(2)}M</span><Chg v={yoy('HOUST')} /><small>New homes started, annual rate. Census via FRED, {monthLabel(p.date)}</small></div>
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
        <Chg v={yoy('MEDLISPRI12086')} />
        <p style={{ marginTop: 8 }}>Realtor.com via FRED, {monthLabel(p.date)}. One number, tradable long or short.</p>
      </div>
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
