import { forwardRef, useEffect } from 'react';
import { cornerPin } from '../../lib/cornerPin';
import CoffeeSteam from './CoffeeSteam';
import SnowZone from './SnowZone'; /* Snow particles Test */
import WindowSnow from './WindowSnows';
import ScreenCarousel from './ScreenCarrousel';

const SHOT_W = 1920;
const SHOT_H = 1380;
  // Esquinas de la pantalla en px de la imagen: arriba-izq, arriba-der, abajo-der, abajo-izq
  const CORNERS = [
    [432, 215],
    [730, 212],
    [740, 426],
    [434, 436],
  ];

  const matrix = cornerPin(SHOT_W, SHOT_H, CORNERS as [number, number][]);
  type Props = {
    sceneSrc: string;
    screenSrcs: string[];   
    playing: boolean;
  };

  // Imagen original de referencia (cámbialo por el tamaño real de tu imagen)
  const W = 1182;
  const H = 665;



  const LaptopScene = forwardRef<HTMLDivElement, Props>(function LaptopScene(
    { sceneSrc, screenSrcs, playing },   
    ref
  ) {
    // 2) aquí va el useEffect
    useEffect(() => {
      const fit = () => {
        const s = Math.max(window.innerWidth / W, window.innerHeight / H);
        document.documentElement.style.setProperty('--fit', String(s));
      };
      fit();
      window.addEventListener('resize', fit);
      return () => window.removeEventListener('resize', fit);
    }, []);

    // 3) después el return con el JSX
    return (
      <div className="absolute inset-0 overflow-hidden bg-black">
        {/* Capa 1: centra y ajusta a la ventana. GSAP no la toca */}
        <div
          className="absolute left-1/2 top-1/2"
          style={{
            width: W,
            height: H,
            transform: 'translate(-50%, -50%) scale(var(--fit, 1))',
          }}
        >
          {/* Capa 2: la que anima GSAP */}
          <div ref={ref} style={{ width: W, height: H, transformOrigin: '50% 50%' }}>
            <img
              src={sceneSrc}
              alt=""
              className="absolute left-0 top-0 max-w-none"
              style={{ width: W, height: H }}
            />
          <div
            className="absolute left-0 top-0 overflow-hidden"
            style={{ width: SHOT_W, height: SHOT_H, transformOrigin: '0 0', transform: matrix }}
          >
          <ScreenCarousel srcs={screenSrcs} playing={playing} />
          </div>
          {/* <SnowZone /> */}
          <WindowSnow/>  
          <CoffeeSteam />
          </div>
        </div>
      </div>
    );
  });

export default LaptopScene;