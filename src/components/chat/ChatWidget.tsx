'use client';

import { useEffect, useRef, useState } from 'react';
import './chat.css';

type Dir = 'flat' | 'up' | 'down';
type Msg = { role: 'user' | 'assistant'; content: string; kind?: 'trade' };
type Chip = { label: string; value: string };

const N = 64;

/* Animated price box. Pure illustration: no real prices, buttons are for show. */
function TradeBox({ dir, onPick }: { dir: Dir; onPick: (d: Dir) => void }) {
  const [pts, setPts] = useState<number[]>(() => Array.from({ length: N }, () => 50));
  const dirRef = useRef<Dir>(dir);
  dirRef.current = dir;
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const id = setInterval(() => {
      setPts((p) => {
        const d = dirRef.current;
        const drift = d === 'up' ? 1.1 : d === 'down' ? -1.1 : 0;
        const last = p[p.length - 1];
        let next = last + drift * (reduce ? 0.3 : 1) + (Math.random() - 0.5) * 4.2;
        if (next > 90) next = 88 - Math.random() * 6;
        if (next < 10) next = 12 + Math.random() * 6;
        return [...p.slice(1), next];
      });
    }, 160);
    return () => clearInterval(id);
  }, []);

  const color = dir === 'down' ? '#f87171' : dir === 'up' ? '#4ade80' : '#d4d4d8';
  const W = 300, H = 110;
  const lo = Math.min(...pts), hi = Math.max(...pts), span = Math.max(hi - lo, 18);
  const xy = pts.map((v, i) => [(i / (N - 1)) * W, H - 8 - ((v - lo) / span) * (H - 22)]);
  const line = xy.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('');
  const head = xy[xy.length - 1];
  const press = (d: Dir) => { onPick(d); setFlash(true); setTimeout(() => setFlash(false), 1400); };

  return (
    <div className="dxc-tb" data-dir={dir}>
      <div className="dxc-tb-top">
        <span>MIAMI HOME PRICES</span>
        <i style={{ color }}>{dir === 'up' ? 'trending up' : dir === 'down' ? 'trending down' : 'waiting for your view'}</i>
      </div>
      <div className="dxc-tb-chart">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
        <defs><linearGradient id="dxcg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={color} stopOpacity=".28" /><stop offset="1" stopColor={color} stopOpacity="0" /></linearGradient></defs>
        <path d={`${line}L${W} ${H}L0 ${H}Z`} fill="url(#dxcg)" />
        <path d={line} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="dxc-tb-dot" style={{ left: `${(head[0] / W) * 100}%`, top: `${(head[1] / H) * 100}%`, background: color, color }} />
      </div>
      <div className="dxc-tb-btns">
        <button type="button" className={`dxc-long${dir === 'up' ? ' on' : ''}`} onClick={() => press('up')}>Long</button>
        <button type="button" className={`dxc-short${dir === 'down' ? ' on' : ''}`} onClick={() => press('down')}>Short</button>
      </div>
      <p className="dxc-tb-note">{flash ? 'Just a demo. No order is placed.' : 'Illustration only. Not a real market or price.'}</p>
    </div>
  );
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [chips, setChips] = useState<Chip[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [typing, setTyping] = useState(false);
  const [dir, setDir] = useState<Dir>('flat');
  const [nudge, setNudge] = useState(false);
  const owns = useRef<boolean | null>(null);
  const started = useRef(false);
  const alive = useRef(true);
  const logRef = useRef<HTMLDivElement>(null);
  const inRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  useEffect(() => { logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: 'smooth' }); }, [msgs, busy, typing, chips, open]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);

  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
  async function say(content: string, kind?: 'trade') {
    setTyping(true); await wait(kind ? 300 : 650 + Math.min(content.length * 9, 900));
    if (!alive.current) return;
    setTyping(false); setMsgs((m) => [...m, { role: 'assistant', content, kind }]);
  }

  async function begin() {
    if (started.current) return;
    started.current = true;
    await say('Welcome to the Global Risk Exchange.');
    await say('Do you currently own real estate?');
    setChips([{ label: 'Yes, I own property', value: 'own' }, { label: 'No, I do not', value: 'none' }]);
  }

  // Pop open by itself shortly after arrival, once per visit.
  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem('dxc-seen') === '1'; } catch { /* ignore */ }
    if (seen) return;
    const t = setTimeout(() => {
      try { sessionStorage.setItem('dxc-seen', '1'); } catch { /* ignore */ }
      setOpen(true); begin();
    }, 4500);
    setNudge(true);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function toggle() {
    const next = !open;
    setOpen(next); setNudge(false);
    try { sessionStorage.setItem('dxc-seen', '1'); } catch { /* ignore */ }
    if (next) begin();
  }

  async function choose(c: Chip) {
    setChips([]);
    setMsgs((m) => [...m, { role: 'user', content: c.label }]);
    if (c.value === 'own' || c.value === 'none') {
      owns.current = c.value === 'own';
      await say(owns.current ? 'Then you already hold a view, whether you meant to or not.' : 'You do not need to own any to have a view on it.');
      await say('Over the next 5 years, will Miami real estate go up in value or down?');
      setMsgs((m) => [...m, { role: 'assistant', content: '', kind: 'trade' }]);
      setChips([{ label: 'Up', value: 'up' }, { label: 'Down', value: 'down' }]);
      return;
    }
    const d: Dir = c.value === 'up' ? 'up' : 'down';
    setDir(d);
    const own = owns.current;
    if (d === 'up') {
      await say(own ? 'Then holding your property is already that bet. Others take the same view without owning anything, by going long.' : 'Going long is how you would take that view without buying a property.');
    } else {
      await say(own ? 'A short is how some owners offset a drop in value. A hedge is never perfect though, since a market follows an index, not your exact property.' : 'Going short is how you would take that view, something that is hard to do with real property.');
    }
    await say('Try the Long and Short buttons above to see how the price box reacts. They are for show only. Ask me anything about how markets like this work.');
    setTimeout(() => inRef.current?.focus({ preventScroll: true }), 100);
  }

  async function send(text: string) {
    const t = text.trim();
    if (!t || busy) return;
    setChips([]);
    const next: Msg[] = [...msgs, { role: 'user', content: t }];
    setMsgs(next); setInput(''); setBusy(true);
    try {
      const r = await fetch('/api/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages: next.filter((m) => !m.kind && m.content) }) });
      const j = await r.json().catch(() => ({}));
      const reply = r.ok && j.reply ? j.reply
        : r.status === 429 ? 'You have asked a lot of questions. Please try again in a few minutes.'
        : 'I cannot answer that right now. You can reach the team at dexetera.org/contact.';
      setMsgs([...next, { role: 'assistant', content: reply }]);
    } catch {
      setMsgs([...next, { role: 'assistant', content: 'The connection failed. Please try again.' }]);
    } finally { setBusy(false); }
  }

  return (
    <div className="dxc" data-open={open ? '1' : '0'}>
      <section className="dxc-panel" role="dialog" aria-label="Ask Dexetera" aria-hidden={!open}>
        <header className="dxc-head">
          <span className="dxc-dot" aria-hidden="true" />
          <b>Global Risk Exchange</b>
          <button type="button" className="dxc-x" aria-label="Close chat" onClick={() => setOpen(false)}>
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          </button>
        </header>
        <div className="dxc-log" ref={logRef} aria-live="polite">
          {msgs.map((m, i) => m.kind === 'trade'
            ? <TradeBox key={i} dir={dir} onPick={setDir} />
            : <div key={i} className={`dxc-m dxc-m--${m.role}`}>{m.content}</div>)}
          {(typing || busy) && <div className="dxc-m dxc-m--assistant dxc-typing" aria-label="Typing"><i /><i /><i /></div>}
          {chips.length > 0 && !typing && (
            <div className="dxc-sug">{chips.map((c) => <button key={c.value} type="button" onClick={() => choose(c)}>{c.label}</button>)}</div>
          )}
        </div>
        <form className="dxc-form" onSubmit={(e) => { e.preventDefault(); send(input); }}>
          <textarea
            ref={inRef} rows={1} value={input} maxLength={600} placeholder="Ask a question"
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input); } }}
            aria-label="Your question"
          />
          <button type="submit" disabled={busy || !input.trim()} aria-label="Send">
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 3.5L13.5 8 9 12.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </form>
        <p className="dxc-note">AI answers can be wrong. Not financial advice.</p>
      </section>
      <button type="button" className={`dxc-bubble${nudge ? ' dxc-nudge' : ''}`} aria-label={open ? 'Close chat' : 'Open chat'} aria-expanded={open} onClick={toggle}>
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H11l-4.2 3.6c-.5.4-1.3.1-1.3-.6V16A2.5 2.5 0 0 1 4 13.5z" fill="currentColor" /><circle cx="9" cy="9.5" r="1.1" fill="#0a0a0b" /><circle cx="12" cy="9.5" r="1.1" fill="#0a0a0b" /><circle cx="15" cy="9.5" r="1.1" fill="#0a0a0b" /></svg>
      </button>
    </div>
  );
}
