// Fondo.tsx
import { useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';

const BLOBS = [
  { color: '#7c3aed', size: '55vmax', x: '10%', y: '5%' },   // violeta
  { color: '#06b6d4', size: '50vmax', x: '60%', y: '0%' },   // cian
  { color: '#ec4899', size: '45vmax', x: '70%', y: '55%' },  // rosa
  { color: '#f59e0b', size: '40vmax', x: '5%', y: '60%' },   // ámbar
];

export default function Aurora() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.utils.toArray<HTMLElement>('.blob').forEach((el) => {
      gsap.to(el, {
        x: () => gsap.utils.random(-200, 200),
        y: () => gsap.utils.random(-150, 150),
        scale: () => gsap.utils.random(0.8, 1.3),
        duration: () => gsap.utils.random(8, 14),
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
      });
    });
  }, { scope: root });

  return (
    <div ref={root} className="pointer-events-none fixed inset-0 overflow-hidden bg-[#0A0A0C]">
      {BLOBS.map((b, i) => (
        <div
          key={i}
          className="blob absolute rounded-full opacity-50 blur-[120px]"
          style={{ background: b.color, width: b.size, height: b.size, left: b.x, top: b.y }}
        />
      ))}
      {/* Velo oscuro para que el título siga siendo el protagonista */}
      <div className="absolute inset-0 bg-black/40" />
    </div>
  );
}