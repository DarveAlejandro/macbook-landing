import { useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';

type Props = {
  srcs: string[];
  playing: boolean;      // el carrusel arranca cuando esto pasa a true
  interval?: number;     // segundos entre imágenes
};

export default function ScreenCarousel({ srcs, playing, interval = 5 }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const current = useRef(0);

  useGSAP(
    () => {
      if (!playing || srcs.length < 2) return;
      const slides = gsap.utils.toArray<HTMLElement>('.slide');
      let timer: gsap.core.Tween;

      const go = () => {
        const from = slides[current.current];
        const nextIndex = (current.current + 1) % slides.length;
        const to = slides[nextIndex];

        gsap.set(to, { zIndex: 2, autoAlpha: 0, scale: 1.05 });
        gsap.to(to, {
          autoAlpha: 1,
          scale: 1,
          duration: 0.9,
          ease: 'power2.inOut',
          onComplete: () => {
            gsap.set(from, { autoAlpha: 0 });
            gsap.set(to, { zIndex: 1 });
            current.current = nextIndex;
            timer = gsap.delayedCall(interval, go);
          },
        });
      };

      timer = gsap.delayedCall(interval, go);

      return () => {
        timer.kill();
        gsap.killTweensOf(slides);
      };
    },
    { scope: root, dependencies: [playing] }
  );

  return (
    <div ref={root} className="absolute inset-0 overflow-hidden bg-black">
      {srcs.map((src, i) => (
        <img
          key={src}
          src={src}
          alt=""
          className="slide absolute inset-0 h-full w-full max-w-none object-cover"
          style={{ opacity: i === 0 ? 1 : 0, zIndex: i === 0 ? 1 : 0 }}
        />
      ))}
    </div>
  );
}