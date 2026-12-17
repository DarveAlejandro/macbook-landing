import type { gsap } from 'gsap';

export type Choreo = { readonly intro: gsap.core.Timeline };
export type SnowEmitter = { emit: (x: number, y: number, strength: number) => void };
