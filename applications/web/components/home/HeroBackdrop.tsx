'use client';

import { useEffect, useRef } from 'react';

export default function HeroBackdrop() {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const element = ref.current;
        const parent = element?.parentElement;

        if (!element || !parent) return;

        let frame = 0;

        const onPointerMove = (event: PointerEvent) => {
            if (event.pointerType === 'touch') return;

            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => {
                const rect = parent.getBoundingClientRect();

                element.style.setProperty('--mx', `${event.clientX - rect.left}px`);
                element.style.setProperty('--my', `${event.clientY - rect.top}px`);
                element.dataset.active = 'true';
            });
        };

        parent.addEventListener('pointermove', onPointerMove);

        return () => {
            cancelAnimationFrame(frame);
            parent.removeEventListener('pointermove', onPointerMove);
        };
    }, []);

    return (
        <div ref={ref} aria-hidden className="hero-backdrop">
            <div className="hero-glow -top-32 right-[-20%] size-[20rem] bg-accent sm:-top-40 sm:right-[-10%] sm:size-[34rem]" />
            <div className="hero-glow top-[38%] -left-40 size-[18rem] bg-cyan [animation-delay:-6s] sm:top-[35%] sm:-left-56 sm:size-[30rem]" />
            <div className="hero-grid" />
            <div className="hero-grid-accent" />
            <div className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-b from-transparent to-bg" />
        </div>
    );
}
