import { useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import type { PointerEvent } from 'react';

const COUNT = 18;
const HOVER_RADIUS = 22;  // alcance del hover (unidades del viewBox 100x120)
const BLOW_RADIUS = 55;   // alcance del soplido

type Particle = {
  x: number; y: number;
  vx: number; vy: number;
  ix: number; iy: number;   // impulso de la interacción (se apaga solo)
  life: number; max: number;
  r: number; phase: number;
};

type Pt = { x: number; y: number };

const rand = gsap.utils.random;

function spawn(p: Particle, randomAge: boolean) {
  p.max = rand(3.2, 5);
  p.life = randomAge ? rand(0, p.max) : 0;
  p.vx = rand(-1.5, 1.5);
  p.vy = rand(-16, -10);
  p.ix = 0;
  p.iy = 0;
  p.r = rand(4, 7);
  p.phase = rand(0, Math.PI * 2);
  p.x = 50 + rand(-12, 12) + p.vx * p.life;
  p.y = 108 + p.vy * p.life;
}

export default function CoffeeSteam() {
  const containerRef = useRef<SVGSVGElement>(null);
  const pointer = useRef<Pt | null>(null);    // dónde está el dedo o mouse
  const pendingBlow = useRef<Pt | null>(null); // soplido por procesar en el próximo frame

  useGSAP(
    () => {
      const circles = gsap.utils.toArray<SVGCircleElement>('.steam-p');
      const particles: Particle[] = circles.map(() => {
        const p = {} as Particle;
        spawn(p, true);
        return p;
      });

      // Aleja de (px, py) a las partículas que estén a menos de `radius`
      const push = (px: number, py: number, radius: number, strength: number) => {
        particles.forEach((p) => {
          const dx = p.x - px;
          const dy = p.y - py;
          const dist = Math.hypot(dx, dy) || 0.001;
          if (dist < radius) {
            const falloff = 1 - dist / radius;       // más cerca = más fuerza
            p.ix += (dx / dist) * strength * falloff;
            p.iy += (dy / dist) * strength * falloff;
          }
        });
      };

      const tick = (_time: number, deltaTime: number) => {
        const dt = Math.min(deltaTime / 1000, 0.05);

        // Hover: empuje suave y continuo mientras el puntero está encima
        if (pointer.current) {
          push(pointer.current.x, pointer.current.y, HOVER_RADIUS, 90 * dt * 10);
        }

        // Clic o toque: soplido fuerte, una sola vez
        if (pendingBlow.current) {
          push(pendingBlow.current.x, pendingBlow.current.y, BLOW_RADIUS, 70);
          pendingBlow.current = null;
        }

        const decay = Math.exp(-2.5 * dt); // el impulso se apaga solo

        particles.forEach((p, i) => {
          p.life += dt;
          if (p.life >= p.max) spawn(p, false);

          const t = p.life / p.max;
          p.x += (p.vx + Math.sin(p.phase + p.life * 1.6) * 5 + p.ix) * dt;
          p.y += (p.vy + p.iy) * dt;
          p.ix *= decay;
          p.iy *= decay;

          const el = circles[i];
          el.setAttribute('cx', String(p.x));
          el.setAttribute('cy', String(p.y));
          el.setAttribute('r', String(p.r * (0.6 + t * 1.2)));
          el.setAttribute('opacity', String(Math.sin(Math.PI * t) * 0.5));
        });
      };

      gsap.ticker.add(tick);
      return () => gsap.ticker.remove(tick);
    },
    { scope: containerRef }
  );

  // Convierte coordenadas de pantalla a las del viewBox del SVG.
  // Compensa el scale, x, y y rotate de la escena (como en onMove de la cuerda).
  const toLocal = (e: PointerEvent): Pt | null => {
    const svg = containerRef.current;
    const ctm = svg?.getScreenCTM();
    if (!svg || !ctm) return null;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const p = pt.matrixTransform(ctm.inverse());
    return { x: p.x, y: p.y };
  };

  return (
    <>
      <svg
        ref={containerRef}
        viewBox="0 0 100 120"
        className="pointer-events-none absolute overflow-visible"
        style={{ left: 265, top: 315, width: 85, height: 110 }}
      >
        <defs>
          <filter id="steam-blur" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" />
          </filter>
        </defs>
        <g filter="url(#steam-blur)" fill="#ffffff">
          {Array.from({ length: COUNT }, (_, i) => (
            <circle key={i} className="steam-p" cx="50" cy="108" r="5" opacity="0" />
          ))}
        </g>
      </svg>

      {/* Interactive Zone */}
      <div
        className="pointer-events-auto absolute"
        style={{
          left: 237, top: 270, width: 140, height: 160,
          /* background: 'rgba(255,0,0,.25)', */
          touchAction: 'none',
        }}
        onPointerMove={(e) => { pointer.current = toLocal(e); }}
        onPointerLeave={() => { pointer.current = null; }}
        onPointerCancel={() => { pointer.current = null; }}
        onPointerUp={(e) => { if (e.pointerType !== 'mouse') pointer.current = null; }}
        onPointerDown={(e) => {
          const p = toLocal(e);
          pointer.current = p;
          pendingBlow.current = p;
        }}
      />
    </>
  );
}