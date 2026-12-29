import { useRef } from 'react';
import { gsap } from 'gsap';
import LaptopScene from '../components/welcome/LaptopScene';
import { createZoomOutTl } from '../components/animations/welcome/CreateZoomOutTl';


export default function PruebaLaptop() {
  const laptop = useRef<HTMLDivElement>(null);

  return (

    <div className="relative h-screen bg-black">
      <LaptopScene ref={laptop} sceneSrc="/images/welcome/escena.jpeg" screenSrc="/images/welcome/final-2.jpeg"/>

      <button
        className="absolute left-4 top-4 z-10 bg-white px-3 py-1"
          onClick={() => createZoomOutTl(laptop.current!)}
      >
        Alejar
      </button>
    </div>
  );
}