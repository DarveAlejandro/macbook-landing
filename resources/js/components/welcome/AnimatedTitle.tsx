import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { forwardRef, useImperativeHandle, useRef, type CSSProperties, type MouseEvent } from 'react';
gsap.registerPlugin(useGSAP);


const STRAIGHT_PATH = 'M 10 100 Q 500 100 990 100';
const SAGGED_PATH = 'M 10 100 Q 500 190 990 100';
/* Colores SVG */
const BULB_COLORS = ['#c084fc', '#2dd4bf', '#fb7185', '#47e5fd'];
const BULB_COUNT = 13;
const BULBS = Array.from({ length: BULB_COUNT }, (_, i) => ({
  t: 0.06 + (i / (BULB_COUNT - 1)) * 0.88, // posición a lo largo de la cuerda (0 a 1)
  color: BULB_COLORS[i % BULB_COLORS.length],
  drop: i % 2 ? 14 : 0, // los impares cuelgan más abajo
}));

export type AnimatedTitleHandle = {
  /** Timeline completo del título (listo para agregarlo a un timeline padre) */
  readonly timeline: gsap.core.Timeline;
  /** Se resuelve cuando la textura y la fuente ya están listas */
  readonly ready: Promise<void>;
};

type Props = {
  title: string;
  subtitle: string;
  maskSrc: string;
  /** Letra que recibe el gorrito. Por defecto, la última (como en tu Blade) */
  hatIndex?: number;
};

  const AnimatedTitle = forwardRef<AnimatedTitleHandle, Props>(function AnimatedTitle({ title, subtitle, maskSrc, hatIndex },ref) {
    const root = useRef<HTMLDivElement>(null);
    const h1Ref = useRef<HTMLHeadingElement>(null);
    const h2Ref = useRef<HTMLHeadingElement>(null);
    const svgRef = useRef<SVGSVGElement>(null);
    const pathRef = useRef<SVGPathElement>(null);
    const hatRef = useRef<SVGSVGElement>(null);
    const puffLayer = useRef<HTMLDivElement>(null);
    const canInteract = useRef(false);
    const tlRef = useRef<gsap.core.Timeline | null>(null);
    const readyRef = useRef<Promise<void>>(Promise.resolve());

    const titleLetters = [...title];
    const subLetters = [...subtitle];
    const half = titleLetters.length / 2;
    const hatAt = Math.min(hatIndex ?? titleLetters.length - 1, titleLetters.length - 1);

    useImperativeHandle(
      ref,
      () => ({
        get timeline() {
          return tlRef.current!;
        },
        get ready() {
          return readyRef.current;
        },
      }),
    []
  );

  useGSAP(
    () => {
      const h1 = h1Ref.current!;
      const h2 = h2Ref.current!;
      const svg = svgRef.current!;
      const path = pathRef.current!;
      const hat = hatRef.current!;
      const layer = puffLayer.current!;
      const target = hat.parentElement as HTMLElement; // la letra que lleva el gorrito

      /* ---------- Textura repartida entre las letras (equivale a "cover") ---------- */
      const applyMask = (img: HTMLImageElement) => {
        const bw = h1.offsetWidth;
        const bh = h1.offsetHeight;
        const ratio = img.naturalWidth / img.naturalHeight || 1;
        const w = bw / bh > ratio ? bw : bh * ratio;
        const h = w / ratio;
        const ox = (bw - w) / 2;
        const oy = (bh - h) / 2;
        h1.querySelectorAll<HTMLElement>('.masked-letter').forEach((el) => {
          el.style.setProperty('--bw', `${w}px`);
          el.style.setProperty('--bh', `${h}px`);
          // offsetLeft/Top no se ven afectados por los transforms de GSAP
          el.style.setProperty('--bx', `${ox - el.offsetLeft}px`);
          el.style.setProperty('--by', `${oy - el.offsetTop}px`);
        });
      };

      /* ---------- Humo ---------- */
      // Cristal de nieve: tres líneas cruzadas
      const FLAKE_SVG = `<svg viewBox="-10 -10 20 20" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M0 -9V9M-7.8 -4.5L7.8 4.5M-7.8 4.5L7.8 -4.5"/></svg>`;

      /* ---------- Nieve ---------- */
      const spawnFlake = (strength: number) => {
      const r = h2.getBoundingClientRect();
      const crystal = Math.random() < 0.45; // mezcla de cristales y puntos
      const size =
        gsap.utils.random(crystal ? 9 : 3, crystal ? 16 : 7) * (0.7 + strength * 0.4);

      const flake = document.createElement('div');
      Object.assign(flake.style, {
        position: 'fixed',
        left: `${r.left - size / 2}px`,
        top: `${r.top + gsap.utils.random(0, r.height)}px`,
        width: `${size}px`,
        height: `${size}px`,
        pointerEvents: 'none',
        color: '#dff3ff',
        ...(crystal
          ? {}
          : {
              borderRadius: '50%',
              background: '#fff',
              boxShadow: '0 0 6px 2px rgba(200,230,255,0.7)',
            }),
      });
      if (crystal) flake.innerHTML = FLAKE_SVG;
      layer.appendChild(flake);

      const dur = gsap.utils.random(1.4, 2.4);
      gsap
        .timeline({ onComplete: () => flake.remove() })
        .fromTo(
          flake,
          { autoAlpha: 0, scale: 0.4 },
          { autoAlpha: 1, scale: 1, duration: 0.2 }
        )
        .to(
          flake,
          {
            y: gsap.utils.random(50, 120),     // cae
            x: gsap.utils.random(-60, -10),    // se queda atrás del texto
            rotate: crystal ? gsap.utils.random(-180, 180) : 0,
            duration: dur,
            ease: 'power1.in',
          },
          0
        )
        .to(flake, { autoAlpha: 0, duration: dur * 0.4 }, dur * 0.6);
      };

      /* ---------- 1) H1: las dos mitades se separan ---------- */
      const h1Tl = gsap
          .timeline()
          .from('.t-left', {
            opacity: 0, y: 100, rotateX: 90, duration: 2,
            stagger: 0.05, ease: 'power4.out',
          })
          .from(
            '.t-right',
            {
              opacity: 0, y: -100, rotateX: -90, duration: 2,
              stagger: { each: 0.05, from: 'end' }, ease: 'power4.out',
            },
            0
          );

      /* ---------- 2) Cuerda ---------- */
      const fallDistance = svg.getBoundingClientRect().top + 100;
      const stringTl = gsap
        .timeline({ onComplete: () => (canInteract.current = true) })
        .set(svg, { autoAlpha: 1 })
        .from(svg, { y: -fallDistance, duration: 0.7, ease: 'power2.in' })
        .fromTo(
          path,
          { attr: { d: SAGGED_PATH } },
          {
            attr: { d: STRAIGHT_PATH },
            duration: 1.6,
            ease: 'elastic.out(1, 0.25)',
            immediateRender: false,
          }
        );

      /* ---------- 3) H2 con humo ---------- */
      const letters = gsap.utils.toArray<HTMLElement>('.h2-letter');
      const last = letters.length - 1;
      const MAX_LIFT = 40, MAX_TILT = 14, CURVE = 2.2, STEP = 28;
      const weight = (i: number) => Math.pow((last - i) / last, CURVE);
      const startX = -window.innerWidth * 0.6;
      let lastX = startX;

      const h2Tl = gsap
        .timeline()
        .fromTo(
          h2,
          { x: startX, autoAlpha: 0 },
          {
            x: 0, autoAlpha: 1, duration: 1, ease: 'power3.out',
            onUpdate: function (this: gsap.core.Tween) {
              const x = gsap.getProperty(h2, 'x') as number;
            if (x - lastX >= STEP) {
              lastX = x;
              spawnFlake(this.ratio);   // antes: spawnPuff(0.7 + this.ratio * 0.9)
            }
            },
          }
        )
        .to(
          letters,
          {
            y: (i: number) => -MAX_LIFT * weight(i),
            rotate: (i: number) => -MAX_TILT * weight(i),
            duration: 0.35, ease: 'sine.inOut',
            stagger: { each: 0.012, from: 'end' },
          },
          0.25
        )
        .to(letters, {
          y: 0, rotate: 0, duration: 0.9, ease: 'elastic.out(1, 0.45)',
          stagger: { each: 0.025, from: 'end' },
        });

      /* ---------- 4) Gorrito ----------
         Los valores con función se evalúan cuando el tween arranca, no al
         construir el timeline, así que la medición ya ocurre con el H1 en su sitio. */
      const hatTl = gsap
        .timeline()
        .set([hat, target], { transformOrigin: '50% 100%' })
        .set(hat, { autoAlpha: 1 })
        .fromTo(
        hat,
        { y: () => -window.innerHeight, rotate: -40 },
        { y: 0, rotate: 12, duration: 0.7, ease: 'power2.in', immediateRender: false }
        )
        .to(hat, { scaleY: 0.7, scaleX: 1.15, duration: 0.08, ease: 'power1.out' })
        .to(target, { scaleY: 0.85, duration: 0.08, ease: 'power1.out' }, '<')
        .to([hat, target], {
          scaleX: 1, scaleY: 1, duration: 1.3, ease: 'elastic.out(1, 0.3)',
        })
        .to(hat, { y: -14, duration: 0.15, ease: 'power2.out' }, '<')
        .to(hat, { y: 0, duration: 0.6, ease: 'bounce.out' }, '>');
    
        /* ---------- 7) Colores neón del gorrito ---------- */
      const SHEEN = ['#9f1239', '#e11d48', '#be123c'];
      const stops = gsap.utils.toArray<SVGStopElement>('.hat-stop');

      const hatColors = stops.map((stop, i) =>
        gsap.to(stop, {
          attr: { 'stop-color': SHEEN[(i + 2) % SHEEN.length] },
          duration: 2.2,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          delay: i * 0.6,
          paused: true,
        })
      );

      const pom = gsap.to('.hat-pom', {
        opacity: 0.55,
        duration: 0.9,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        paused: true,
      });
      /* ---------- 5) Luces ---------- */
        const bulbEls = gsap.utils.toArray<SVGGElement>('.bulb');
        const bulbBodies = gsap.utils.toArray<SVGGElement>('.bulb-body');

        // Coloca cada foco sobre la curva actual. Corre en cada frame, así que
        // siguen a la cuerda cuando la estiras con el mouse.
        const placeBulbs = () => {
        const len = path.getTotalLength();
        bulbEls.forEach((el) => {
            const d = parseFloat(el.dataset.t!) * len;
            const p = path.getPointAtLength(d);
            const q = path.getPointAtLength(Math.min(len, d + 1));
            const angle = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI;
            el.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${angle * 0.25})`);
        });
        };
        gsap.ticker.add(placeBulbs);
        placeBulbs();

        // Parpadeo: tweens infinitos, creados pausados y FUERA del timeline
        // (un repeat:-1 dentro del timeline lo volvería infinito)
        const twinkles = bulbEls.map((el) =>
        gsap.to(el.querySelector('.bulb-glow'), {
            opacity: 0.3,
            duration: gsap.utils.random(0.6, 1.4),
            delay: gsap.utils.random(0, 1),
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
            paused: true,
        })
        );

        // Los focos arrancan apagados y se encienden de izquierda a derecha
        gsap.set(bulbBodies, { autoAlpha: 0, scale: 0, transformOrigin: '50% 0%' });

        const bulbsTl = gsap
        .timeline()
        .to(bulbBodies, {
            autoAlpha: 1,
            scale: 1,
            duration: 0.2,
            ease: 'back.out(3)',
            stagger: 0.1,
        })
        .call(() => twinkles.forEach((t) => t.play()));
        


      /* ---------- Textura y fuente listas ---------- */
      let cancelled = false;
      const img = new Image();
      img.src = maskSrc;
      readyRef.current = Promise.all([
        img.decode().then(() => true, () => false),
        document.fonts.ready,
      ]).then(([ok]) => {
        if (cancelled) return;
        if (ok) applyMask(img);
        else h1.classList.add('mask-failed');
      });

      const onResize = () => img.naturalWidth && applyMask(img);
      window.addEventListener('resize', onResize);


      /* ---------- Timeline Mestro ---------- */
      tlRef.current = gsap
        .timeline()
        .add(h1Tl)
        .add(stringTl, 0.5)
        .add(bulbsTl, '<0.7')   
        .add(h2Tl, '-=0.6')      
        .add(hatTl)
        .call(() => {
          hatColors.forEach((t) => t.play());
          pom.play();
        });

    return () => {
        cancelled = true;
        gsap.ticker.remove(placeBulbs);   
        window.removeEventListener('resize', onResize);
        gsap.killTweensOf(Array.from(layer.children));
        layer.replaceChildren();
        };
    },
    { scope: root }
  );

  /* ---------- Interacción de la cuerda ---------- */
  const onMove = (e: MouseEvent) => {
    const svg = svgRef.current;
    if (!svg || !canInteract.current) return;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM()!.inverse());
    gsap.to(pathRef.current, {
      attr: {
        d: `M 10 100 Q ${gsap.utils.clamp(10, 990, p.x)} ${gsap.utils.clamp(0, 200, p.y)} 990 100`,
      },
      duration: 0.1, ease: 'power3.out', overwrite: true,
    });
  };

  const onLeave = () => {
    if (!canInteract.current) return;
    gsap.to(pathRef.current, {
      attr: { d: STRAIGHT_PATH },
      duration: 1.5, ease: 'elastic.out(1.2, 0.12)', overwrite: true,
    });
  };

  return (
    <div
      ref={root}
      className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center text-white font-['Helvetica_Now_Display']"
    >
      <div className="flex flex-col items-center text-center">
        <h1
          ref={h1Ref}
          aria-label={title}
          className="title-font relative text-7xl sm:text-8xl lg:text-9xl font-bold tracking-tighter"

          style={{ '--mask-img': `url("${maskSrc}")` } as CSSProperties}
        >
          {titleLetters.map((ch, i) => (
            <span
              key={i}
              aria-hidden="true"
              data-char={ch}
              className={`masked-letter ${i < half ? 't-left' : 't-right'}`}
            >
              {ch === ' ' ? '\u00A0' : ch}
              {i === hatAt && (
            <svg
            ref={hatRef}
            viewBox="0 0 100 100"
            className="invisible pointer-events-none absolute z-10"
            style={{
                width: '0.83em',
                height: '0.83em',
                left: 'calc(50% - 0.36em)',
                bottom: 'calc(100% - 0.45em)',
                overflow: 'visible',
            }}
            >
            <defs>
            <linearGradient id="hat-grad" x1="0" y1="0" x2="1" y2="1">
              <stop className="hat-stop" offset="0"   stopColor="#9f1239" />  {/* granate: sombra */}
              <stop className="hat-stop" offset="0.5" stopColor="#e11d48" />  {/* rojo vivo */}
              <stop className="hat-stop" offset="1"   stopColor="#be123c" />  {/* rojo profundo */}
            </linearGradient>
                <filter id="hat-glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="3" result="b" />
                <feMerge>
                    <feMergeNode in="b" />
                    <feMergeNode in="SourceGraphic" />
                </feMerge>
                </filter>
            </defs>

            <g filter="url(#hat-glow)">
                <path d="M14 80 Q 30 20 78 18 Q 68 45 88 80 Z" fill="url(#hat-grad)" />
                <ellipse className="hat-shine" cx="38" cy="38" rx="7" ry="13" fill="#fff" opacity="0"
              transform="rotate(-35 38 38)" />
                <rect x="4" y="74" width="92" height="20" rx="10" fill="#fff1f2" />
                <circle className="hat-pom" cx="80" cy="18" r="11" fill="#fff1f2" />
            </g>
            </svg>
              )}
            </span>
          ))}
        </h1>

        <div
          onMouseMove={onMove}
          onMouseLeave={onLeave}
          className="pointer-events-auto 
            w-[28rem] sm:w-[40rem] lg:w-[52rem] max-w-[90vw] 
            -my-6 mb-1"
        >
          <svg ref={svgRef} viewBox="0 0 1000 200" className="invisible w-full overflow-visible">
            <defs>
              <filter id="bulb-glow" x="-150%" y="-150%" width="400%" height="400%">
                  <feGaussianBlur stdDeviation="8" />
              </filter>
            </defs>

            <path ref={pathRef} d={STRAIGHT_PATH} stroke="white" strokeWidth="2" fill="transparent" />

            {BULBS.map((b, i) => (
              // <g> exterior: lo posiciona el ticker. <g> interior: lo anima GSAP.
              <g key={i} className="bulb" data-t={b.t}>
                  <g className="bulb-body">
                    <line x1="0" y1="0" x2="0" y2={b.drop} stroke="#666" strokeWidth="2" />
                    <g transform={`translate(0 ${b.drop})`}>
                        <circle className="bulb-glow" cx="0" cy="22" r="18" fill={b.color} filter="url(#bulb-glow)" />
                        <rect x="-5" y="0" width="10" height="11" rx="2" fill="#2b2b2b" />
                        <path d="M -8 10 Q -12 30 0 34 Q 12 30 8 10 Z" fill={b.color} />
                        <ellipse cx="-3" cy="18" rx="2" ry="4" fill="#fff" opacity="0.55" />
                    </g>
                  </g>
              </g>
            ))}
          </svg>
        </div>

        <h2
          ref={h2Ref}
          aria-label={subtitle}
          className="sub-font invisible 
            text-lg sm:text-xl lg:text-2xl 
            font-light uppercase 
            tracking-[0.35em] text-white/80 -mr-[0.35em]"
        >
          {subLetters.map((ch, i) => (
              <span key={i} aria-hidden="true" className="h2-letter inline-block">
                {ch === ' ' ? '\u00A0' : ch}
              </span>
              )
            )
          }
        </h2>
      </div>
      <div ref={puffLayer} className="pointer-events-none fixed inset-0" />
    </div>
  );
});

export default AnimatedTitle;