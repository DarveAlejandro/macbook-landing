import { gsap } from 'gsap';

const W = 1182, H = 665;
const SCREEN_CX = 584, SCREEN_CY = 322;
const SCREEN_W = 302, SCREEN_H = 217;

function zoomToCover() {
  const fit = Math.max(innerWidth / W, innerHeight / H);
  return Math.max(innerWidth / fit / SCREEN_W, innerHeight / fit / SCREEN_H) * 1.05;
}

export function createZoomOutTl(scene: HTMLElement, glow?: HTMLElement | null) {
  gsap.set(scene, {
    transformOrigin: `${SCREEN_CX}px ${SCREEN_CY}px`,
    scale: zoomToCover(),
    x: W / 2 - SCREEN_CX,   // centra la pantalla en la ventana al inicio
    y: H / 2 - SCREEN_CY,
    rotate: 1,
    filter: 'blur(0px)',
  });

  const tl = gsap.timeline();

  // Movimiento principal
  tl.to(scene, {
    scale: 1, x: 0, y: 0, rotate: 0,
    duration: 3, ease: 'expo.inOut',
  }, 0);

  // Desenfoque: sube rápido y baja al asentarse
  tl.to(scene, { filter: 'blur(1.5px)', duration: 0.7, ease: 'power2.in' }, 0)
    .to(scene, { filter: 'blur(0px)', duration: 1.4, ease: 'power2.out' }, 0.7);

  // Brillo de la pantalla que se apaga al alejarte
  if (glow) {
    tl.fromTo(glow, { opacity: 1 }, { opacity: 0, duration: 2, ease: 'power1.out' }, 0.3);
  }

  return tl;
}