'use client';

import { useEffect, useState } from 'react';
import './realestate.css';
import { RxHeader, RxHero, RxStats, RxCorners } from './RealEstateTop';
import ChatWidget from '../chat/ChatWidget';
import { RxBuilt, RxAI, RxFind, RxFaces, RxTunnel, RxAccordions, RxConversion, RxFooter, RxPill } from './RealEstateBottom';

export default function RealEstatePage() {
  const [open, setOpen] = useState<string | null>(null);

  // reveal-on-scroll for elements marked .rx-rv
  useEffect(() => {
    const els = Array.from(document.querySelectorAll('.rx .rx-rv'));
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="rx">
      <RxHeader onOpen={setOpen} />
      <main>
        <RxHero />
        <RxStats />
        <RxCorners />
        <RxBuilt />
        <RxAI />
        <RxFind />
        <RxFaces />
        <RxTunnel />
        <RxAccordions open={open} setOpen={setOpen} />
        <RxConversion />
      </main>
      <RxFooter />
      <RxPill />
      <ChatWidget />
    </div>
  );
}
