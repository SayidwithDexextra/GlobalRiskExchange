'use client';

/* Quick, quiet hand-off between dexetera.org and /real-estate.
   Links into /real-estate (and links marked data-realm="out" on the way back)
   fade the screen to black, change route, then fade the new page in.
   Mounted once in the root layout so it survives the client-side route change. */

import { useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';

const TARGET = '/real-estate';
type Dir = 'in' | 'out';

const CSS = `
.rt { position: fixed; inset: 0; z-index: 2147483000; background: #0a0a0b; opacity: 0; pointer-events: all; transition: opacity .35s ease; }
.rt.is-on { opacity: 1; }
.rt.is-off { opacity: 0; transition: opacity .45s ease; }
`;

function ensureStyle() {
  if (document.getElementById('rt-style')) return;
  const s = document.createElement('style');
  s.id = 'rt-style';
  s.textContent = CSS;
  document.head.appendChild(s);
}

export function RealmTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const pending = useRef<null | { dir: Dir; finish: () => void }>(null);

  // When the route actually changes, fade the new page in.
  useEffect(() => {
    const p = pending.current;
    if (!p) return;
    const want = p.dir === 'in' ? TARGET : '/';
    if (pathname === want) {
      const t = setTimeout(() => p.finish(), 120);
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
      const el = document.createElement('div');
      el.className = 'rt';
      document.body.appendChild(el);
      requestAnimationFrame(() => el.classList.add('is-on'));

      let navigated = false;
      const go = () => {
        if (navigated) return;
        navigated = true;
        router.push(href, { scroll: true });
      };
      setTimeout(go, 380);

      const finish = () => {
        pending.current = null;
        window.scrollTo(0, 0);
        el.classList.remove('is-on');
        el.classList.add('is-off');
        setTimeout(() => el.remove(), 600);
      };
      pending.current = { dir, finish };
      // safety net: never leave the overlay stuck
      setTimeout(() => { if (pending.current) { go(); setTimeout(() => pending.current && pending.current.finish(), 800); } }, 3500);
    }

    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [router]);

  return null;
}
