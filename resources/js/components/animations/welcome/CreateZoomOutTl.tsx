import { gsap } from 'gsap';

const W = 1182, H = 665;
const SCREEN_CX = 584, SCREEN_CY = 322;
const SCREEN_W = 302, SCREEN_H = 217;

function zoomToCover() {
  const fit = Math.max(innerWidth / W, innerHeight / H);
  return Math.max(innerWidth / fit / SCREEN_W, innerHeight / fit / SCREEN_H) * 1.05;
}

// En CreateZoomOutTl.ts
export function createZoomOutTl(scene: HTMLElement, glow?: HTMLElement | null) {
  gsap.set(scene, {
    transformOrigin: `${SCREEN_CX}px ${SCREEN_CY}px`,
    scale: zoomToCover(),
    x: W / 2 - SCREEN_CX,
    y: H / 2 - SCREEN_CY,
    rotate: 1,
    filter: 'blur(5px)', // <-- Arranca desenfocado para empatar con la salida del título
  });

  const tl = gsap.timeline();

  // Movimiento principal
  tl.to(scene, {
    scale: 1, x: 0, y: 0, rotate: 0,
    duration: 3, ease: 'expo.inOut',
  }, 0);

  // El desenfoque se disipa conforme la cámara pierde velocidad y enfoca el escritorio
  tl.to(scene, {
    filter: 'blur(0px)',
    duration: 1.6,
    ease: 'power2.out',
  }, 0.25);

  if (glow) {
    tl.fromTo(glow, { opacity: 1 }, { opacity: 0, duration: 2, ease: 'power1.out' }, 0.3);
  }

  return tl;
}
