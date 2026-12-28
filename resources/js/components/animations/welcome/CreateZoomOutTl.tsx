import { gsap } from 'gsap';

export function createZoomOutTl(laptop: HTMLElement) {
  return gsap
    .timeline()
    .to(laptop, { scale: 0.45, duration: 1, ease: 'power2.inOut' })     // se aleja
    .to(laptop, { rotateY: '+=360', duration: 1.5, ease: 'power2.inOut' }) // vuelta
    .to(laptop, { scale: 1, duration: 1, ease: 'power2.inOut' });       // regresa
}