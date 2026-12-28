import { useRef } from 'react';
import { gsap } from 'gsap';
import LaptopScene from '../components/welcome/LaptopScene';

export default function PruebaLaptop() {
  const laptop = useRef<HTMLDivElement>(null);

  return (

    <div className="relative h-screen bg-black">
      <LaptopScene ref={laptop} screenSrc="images/welcome/red.jpg" />

      <button
        className="absolute left-4 top-4 z-10 bg-white px-3 py-1"
        onClick={() =>
          gsap.to(laptop.current, { rotateY: '+=360', duration: 1.5, ease: 'power2.inOut' })
        }
      >
        Girar
      </button>
    </div>
  );
}