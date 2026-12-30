import { useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { SNOW_ZONES } from './SnowZone';

const W = 1182;
const H = 665;

// Rango donde viven los copos (cubre todas las zonas, con margen a los lados)
const X_MIN = 200;
const X_MAX = 1200;
const Y_MIN = -30;
const Y_MAX = 330;

// Dos capas de profundidad
const FAR_COUNT = 35;
const NEAR_COUNT = 18;

type Flake = { x: number; y: number; vx: number; vy: number; r: number; phase: number };

const rand = gsap.utils.random;

function makeFlake(far: boolean, anywhere: boolean): Flake {
  return {
    x: anywhere ? rand(X_MIN, X_MAX) : X_MAX + rand(0, 40),
    y: rand(Y_MIN, Y_MAX),
    vx: far ? rand(-45, -25) : rand(-95, -60),   // derecha → izquierda
    vy: far ? rand(10, 18) : rand(22, 38),       // caída ligera
    r: far ? rand(1, 1.6) : rand(2, 3.4),
    phase: rand(0, Math.PI * 2),
  };
}

export default function WindowSnow() {
  const svgRef = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      // En pantallas chicas, menos copos
      const k = window.innerWidth < 640 ? 0.5 : 1;

      const farEls = gsap.utils.toArray<SVGCircleElement>('.snow-far');
      const nearEls = gsap.utils.toArray<SVGCircleElement>('.snow-near');
      const farShow = Math.round(FAR_COUNT * k);
      const nearShow = Math.round(NEAR_COUNT * k);

      const far = farEls.map(() => makeFlake(true, true));
      const near = nearEls.map(() => makeFlake(false, true));

      // Oculta los sobrantes cuando k < 1
      farEls.forEach((el, i) => i >= farShow && el.setAttribute('display', 'none'));
      nearEls.forEach((el, i) => i >= nearShow && el.setAttribute('display', 'none'));

      const step = (list: Flake[], els: SVGCircleElement[], isFar: boolean, dt: number, time: number) => {
        list.forEach((f, i) => {
          f.x += f.vx * dt;
          f.y += (f.vy + Math.sin(f.phase + time * 1.3) * 6) * dt;
          if (f.x < X_MIN - 20 || f.y > Y_MAX + 20) list[i] = makeFlake(isFar, false);
          els[i].setAttribute('cx', String(f.x));
          els[i].setAttribute('cy', String(f.y));
        });
      };

      const tick = (time: number, deltaTime: number) => {
        const dt = Math.min(deltaTime / 1000, 0.05);
        step(far, farEls, true, dt, time);
        step(near, nearEls, false, dt, time);
      };

      gsap.ticker.add(tick);
      return () => gsap.ticker.remove(tick);
    },
    { scope: svgRef }
  );

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${W} ${H}`}
      className="pointer-events-none absolute left-0 top-0 max-w-none"
      style={{ width: W, height: H }}
    >
      <defs>
        {/* La unión de todos tus rectángulos = una sola máscara */}
        <clipPath id="snow-clip">
          {SNOW_ZONES.map(([x, y, w, h], i) => (
            <rect key={i} x={x} y={y} width={w} height={h} />
          ))}
        </clipPath>
        <filter id="snow-near-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="0.8" />
        </filter>
      </defs>

      <g clipPath="url(#snow-clip)">
        <g fill="#fff" opacity="0.55">
          {Array.from({ length: FAR_COUNT }, (_, i) => (
            <circle key={i} className="snow-far" cx="-50" cy="-50" r="1.3" />
          ))}
        </g>
        <g fill="#fff" opacity="0.9" filter="url(#snow-near-blur)">
          {Array.from({ length: NEAR_COUNT }, (_, i) => (
            <circle key={i} className="snow-near" cx="-50" cy="-50" r="2.5" />
          ))}
        </g>
      </g>
    </svg>
  );
}