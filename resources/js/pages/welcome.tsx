import { useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import AnimatedTitle, { type AnimatedTitleHandle } from '@/components/welcome/AnimatedTitle';
import Aurora from '@/components/welcome/Aurora';
import '../../css/welcome.css';

// Si lo usas, cambia esta URL por una imagen local en public/images/welcome/
const MASK_SRC = 'https://i.pinimg.com/564x/d9/54/87/d95487ffab31b9722b12eaf0e5709494.jpg';

export default function Welcome() {
    const titleRef = useRef<AnimatedTitleHandle>(null);

    useGSAP(() => {
        const title = titleRef.current;
        if (!title) return;

        // Timeline maestro: arranca pausado y adopta el del título
        const master = gsap.timeline({ paused: true, delay: 0.1 });
            master.add(title.timeline);
            // Más adelante: master.add(aparecerModelo, '+=0.5');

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
        <div className="relative min-h-screen overflow-hidden text-white">
            <Aurora />

            <div className="relative z-10">
                <AnimatedTitle
                    ref={titleRef}
                    title="Darve.dev"
                    subtitle="Software Developer"
                    maskSrc={MASK_SRC}
                    hatIndex={8} // 3 = la "v" de "Darve". Sin esto cae en la última letra
                />

                {/* Canvas y modelo 3D, comentados por ahora */}
            </div>
        </div>
    );
}