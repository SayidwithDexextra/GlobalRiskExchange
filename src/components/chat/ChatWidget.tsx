'use client';

import { useEffect, useRef, useState } from 'react';
import './chat.css';

type Msg = { role: 'user' | 'assistant'; content: string };

const HELLO: Msg = { role: 'assistant', content: 'Hi, I can answer questions about Dexetera and real estate markets. What would you like to know?' };
const SUGGEST = ['What is a real estate derivative?', 'How would a developer hedge costs?', 'What markets are on this page?'];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([HELLO]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);
  const inRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => { logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: 'smooth' }); }, [msgs, busy, open]);
  useEffect(() => { if (open) setTimeout(() => inRef.current?.focus({ preventScroll: true }), 120); }, [open]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);

  async function send(text: string) {
    const t = text.trim();
    if (!t || busy) return;
    const next: Msg[] = [...msgs, { role: 'user', content: t }];
    setMsgs(next); setInput(''); setBusy(true);
    try {
      const r = await fetch('/api/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages: next.filter((m) => m !== HELLO) }) });
      const j = await r.json().catch(() => ({}));
      const reply = r.ok && j.reply ? j.reply
        : r.status === 429 ? 'You have asked a lot of questions. Please try again in a few minutes.'
        : 'The assistant is not available right now. You can reach the team at dexetera.org/contact.';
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
          <b>Ask Dexetera</b>
          <button type="button" className="dxc-x" aria-label="Close chat" onClick={() => setOpen(false)}>
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          </button>
        </header>
        <div className="dxc-log" ref={logRef} aria-live="polite">
          {msgs.map((m, i) => <div key={i} className={`dxc-m dxc-m--${m.role}`}>{m.content}</div>)}
          {busy && <div className="dxc-m dxc-m--assistant dxc-typing" aria-label="Typing"><i /><i /><i /></div>}
          {msgs.length === 1 && !busy && (
            <div className="dxc-sug">{SUGGEST.map((s) => <button key={s} type="button" onClick={() => send(s)}>{s}</button>)}</div>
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
      <button type="button" className="dxc-bubble" aria-label={open ? 'Close chat' : 'Open chat'} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H11l-4.2 3.6c-.5.4-1.3.1-1.3-.6V16A2.5 2.5 0 0 1 4 13.5z" fill="currentColor" /><circle cx="9" cy="9.5" r="1.1" fill="#0a0a0b" /><circle cx="12" cy="9.5" r="1.1" fill="#0a0a0b" /><circle cx="15" cy="9.5" r="1.1" fill="#0a0a0b" /></svg>
      </button>
    </div>
  );
}
