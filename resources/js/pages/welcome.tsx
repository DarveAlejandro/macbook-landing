import { useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import AnimatedTitle, { type AnimatedTitleHandle } from '@/components/welcome/AnimatedTitle';
import Aurora from '@/components/welcome/Aurora';
import LaptopScene from '@/components/welcome/LaptopScene';
import { createZoomOutTl } from '@/components/animations/welcome/CreateZoomOutTl';
import '../../css/welcome.css';

const MASK_SRC = 'https://i.pinimg.com/564x/d9/54/87/d95487ffab31b9722b12eaf0e5709494.jpg';

export default function Welcome() {
    const [playing, setPlaying] = useState(false);  
    const titleRef = useRef<AnimatedTitleHandle>(null);
    const introLayerRef = useRef<HTMLDivElement>(null);
    const laptopLayerRef = useRef<HTMLDivElement>(null);
    const laptopSceneRef = useRef<HTMLDivElement>(null);

    useGSAP(() => {
        const title = titleRef.current;
        const introLayer = introLayerRef.current;
        const laptopLayer = laptopLayerRef.current;
        const laptopScene = laptopSceneRef.current;
        console.log({ title, introLayer, laptopLayer, laptopScene });
        if (!title || !introLayer || !laptopLayer || !laptopScene) return;

        // 1. Preparamos el zoom out y ocultamos la capa de la laptop al inicio
        const zoomOutTl = createZoomOutTl(laptopScene);
        gsap.set(laptopLayer, { autoAlpha: 0 });

        // 2. Timeline maestro: arranca pausado y adopta el del título
        const master = gsap.timeline({ paused: true, delay: 0.1 });

        master
            // Parte 1: Animación del título
            .add(title.timeline)

            // Parte 2 (0.5s después): aparece la capa de la laptop en primer plano...
            .to(laptopLayer, { autoAlpha: 1, duration: 0.35, ease: 'power1.inOut' }, '+=0.5')

            // ...ocultamos la intro en vivo para que no estorbe ni capture clics...
            .set(introLayer, { autoAlpha: 0 })

            // ...y ejecutamos el zoom out (arranca junto con el crossfade '<')
            .add(zoomOutTl, '<')

            .call(() => setPlaying(true));  // ... Carrousel 

        // Reproduce solo cuando la textura y la fuente ya están listas
        let cancelled = false;
        title.ready.then(() => {
            if (!cancelled) master.play();
        });

        return () => {
            cancelled = true;
        };
    }, []);

    return (
        <div className="relative min-h-screen overflow-hidden bg-black text-white">
            {/* Escena 1: Aurora + Título interactivo */}
            <div ref={introLayerRef} className="relative z-10 min-h-screen">
                <Aurora />
                <AnimatedTitle
                    ref={titleRef}
                    title="Darve.dev"
                    subtitle="Software Developer"
                    maskSrc={MASK_SRC}
                    hatIndex={8}
                />
            </div>

            {/* Escena 2: Laptop que hace zoom out */}
            <div ref={laptopLayerRef} className="pointer-events-none fixed inset-0 z-20">
                <LaptopScene
                    ref={laptopSceneRef}
                    sceneSrc="/images/welcome/escena.jpeg"
                    screenSrcs={['/images/welcome/final-2.jpeg', '/images/welcome/carrusel-2.jpeg']}
                    playing={playing}
                />
            </div>
        </div>
    );
}
