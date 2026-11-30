import {
  forwardRef,
  useImperativeHandle,
  useRef,
  type CSSProperties,
  type MouseEvent,
} from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP);

const STRAIGHT_PATH = 'M 10 100 Q 500 100 990 100';
const SAGGED_PATH = 'M 10 100 Q 500 190 990 100';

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

const AnimatedTitle = forwardRef<AnimatedTitleHandle, Props>(function AnimatedTitle(
  { title, subtitle, maskSrc, hatIndex },
  ref
) {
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
      const spawnPuff = (strength: number) => {
        const r = h2.getBoundingClientRect();
        const size = gsap.utils.random(16, 30) * strength;
        const puff = document.createElement('div');
        Object.assign(puff.style, {
          position: 'fixed',
          left: `${r.left - size / 2}px`,
          top: `${r.bottom - size * 0.8 + gsap.utils.random(-4, 4)}px`,
          width: `${size}px`,
          height: `${size}px`,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.18) 55%, rgba(255,255,255,0) 72%)',
          pointerEvents: 'none',
        });
        layer.appendChild(puff);
        gsap.fromTo(
          puff,
          { scale: 0.4, autoAlpha: 0.8 },
          {
            scale: gsap.utils.random(2.2, 3.6),
            x: gsap.utils.random(-50, -10),
            y: gsap.utils.random(-45, -10),
            autoAlpha: 0,
            duration: gsap.utils.random(0.8, 1.3),
            ease: 'power2.out',
            onComplete: () => puff.remove(),
          }
        );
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
                spawnPuff(0.7 + this.ratio * 0.9);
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
          { y: () => -(hat.getBoundingClientRect().bottom + 40), rotate: -40 },
          { y: 0, rotate: 12, duration: 0.9, ease: 'power2.in', immediateRender: false }
        )
        .to(hat, { scaleY: 0.7, scaleX: 1.15, duration: 0.08, ease: 'power1.out' })
        .to(target, { scaleY: 0.85, duration: 0.08, ease: 'power1.out' }, '<')
        .to([hat, target], {
          scaleX: 1, scaleY: 1, duration: 1.3, ease: 'elastic.out(1, 0.3)',
        })
        .to(hat, { y: -14, duration: 0.15, ease: 'power2.out' }, '<')
        .to(hat, { y: 0, duration: 0.6, ease: 'bounce.out' }, '>');

      /* ---------- Timeline del título ---------- */
      // OJO: no lo pauses aquí. Un timeline pausado que se anida en otro no avanza.
      // El padre lo adopta de inmediato y el padre sí arranca pausado.
      tlRef.current = gsap
        .timeline()
        .add(h1Tl)
        .add(stringTl, '-=0.8')
        .add(h2Tl)
        .add(hatTl);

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

      return () => {
        cancelled = true;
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
          className="relative text-7xl font-bold tracking-tighter"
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
                  width="60"
                  height="60"
                  className="invisible pointer-events-none absolute z-10"
                  style={{ left: 'calc(50% - 26px)', bottom: 'calc(100% - 14px)' }}
                >
                  <path d="M14 80 Q 30 20 78 18 Q 68 45 88 80 Z" fill="#d62828" />
                  <rect x="4" y="74" width="92" height="20" rx="10" fill="#fff" />
                  <circle cx="80" cy="18" r="11" fill="#fff" />
                </svg>
              )}
            </span>
          ))}
        </h1>

        <div
          onMouseMove={onMove}
          onMouseLeave={onLeave}
          className="pointer-events-auto w-[28rem] max-w-[90vw] py-6"
        >
          <svg ref={svgRef} viewBox="0 0 1000 200" className="invisible w-full overflow-visible">
            <path ref={pathRef} d={STRAIGHT_PATH} stroke="white" fill="transparent" />
          </svg>
        </div>

        <h2 ref={h2Ref} aria-label={subtitle} className="invisible text-lg">
          {subLetters.map((ch, i) => (
            <span key={i} aria-hidden="true" className="h2-letter inline-block">
              {ch === ' ' ? '\u00A0' : ch}
            </span>
          ))}
        </h2>
      </div>

      <div ref={puffLayer} className="pointer-events-none fixed inset-0" />
    </div>
  );
});

export default AnimatedTitle;