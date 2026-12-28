import { forwardRef } from 'react';

type Props = {
  screenSrc: string; // el screenshot del final de la animación
};

const LaptopScene = forwardRef<HTMLDivElement, Props>(function LaptopScene(
  { screenSrc },
  ref
) {
  return (
    // ESCENARIO: aquí vive la perspectiva (la "cámara")
    <div
      className="absolute inset-0 flex items-center justify-center"
      style={{ perspective: '1400px' }}
    >
      {/* LAPTOP: esto es lo que GSAP va a escalar y girar */}
      <div
        ref={ref}
        className="relative w-[min(56rem,90vw)]"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* TAPA */}
        <div
          className="relative w-full"
          style={{ aspectRatio: '16 / 10', transformStyle: 'preserve-3d' }}
        >
          {/* Cara delantera: marco + pantalla */}
          <div
            className="absolute inset-0 rounded-t-2xl bg-neutral-900 p-3 pb-4"
            style={{ backfaceVisibility: 'hidden' }}
          >
            <img
              src={screenSrc}
              alt=""
              className="h-full w-full rounded-md object-cover"
            />
          </div>

          {/* Cara trasera: la tapa de aluminio, vista al girar */}
          <div
            className="absolute inset-0 rounded-t-2xl bg-neutral-400"
            style={{ transform: 'rotateY(180deg)', backfaceVisibility: 'hidden' }}
          />
        </div>

        {/* BASE */}
        <div className="-ml-[5%] h-4 w-[110%] rounded-b-2xl bg-neutral-500" />
      </div>
    </div>
  );
});

export default LaptopScene;