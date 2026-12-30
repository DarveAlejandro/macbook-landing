import { useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';

export default function CoffeeSteam() {
  const containerRef = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      const wisps = gsap.utils.toArray<SVGPathElement>('.steam-wisp');

      wisps.forEach((wisp, i) => {
        // Estado inicial abajo e invisible
        gsap.set(wisp, {
          y: 12,
          scaleY: 0.7,
          opacity: 0,
          transformOrigin: '50% 100%',
        });

        // Bucle infinito escalonado para cada hilo de vapor
        gsap
          .timeline({ repeat: -1, delay: i * 1.1 })
          .to(wisp, {
            opacity: 0.45,
            duration: 1.2,
            ease: 'sine.inOut',
          })
          .to(
            wisp,
            {
              y: -38,
              x: i % 2 === 0 ? 7 : -7, // leve deriva horizontal
              scaleY: 1.25,
              duration: 3.4,
              ease: 'sine.inOut',
            },
            0
          )
          .to(
            wisp,
            {
              opacity: 0,
              duration: 1.4,
              ease: 'sine.in',
            },
            2.0
          );
      });
    },
    { scope: containerRef }
  );

  return (
    <svg
      ref={containerRef}
      viewBox="0 0 100 120"
      className="pointer-events-none absolute overflow-visible"
      style={{
        // Coordenadas calibradas sobre la boca de la taza en la imagen 1182x665
        left: 265,
        top: 315,
        width: 85,
        height: 110,
      }}
    >
      <defs>
        {/* Desenfoque para que parezca vapor real y no líneas dibujadas */}
        <filter id="steam-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4.5" />
        </filter>
      </defs>

      <g filter="url(#steam-blur)" fill="none" stroke="#ffffff" strokeLinecap="round">
        {/* Hilo izquierdo */}
        <path
          className="steam-wisp"
          d="M 32 105 C 22 82, 42 62, 30 38 C 22 22, 34 10, 30 0"
          strokeWidth="6"
        />
        {/* Hilo central (más grueso) */}
        <path
          className="steam-wisp"
          d="M 50 108 C 62 84, 38 60, 52 35 C 60 18, 46 8, 50 -5"
          strokeWidth="8"
        />
        {/* Hilo derecho */}
        <path
          className="steam-wisp"
          d="M 68 105 C 76 85, 58 65, 68 42 C 75 26, 62 12, 66 2"
          strokeWidth="5.5"
        />
      </g>
    </svg>
  );
}
