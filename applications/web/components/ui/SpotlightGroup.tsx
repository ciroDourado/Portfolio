'use client';

import { useRef } from 'react';

interface SpotlightGroupProps {
    className?: string;
    children: React.ReactNode;
}

export default function SpotlightGroup({ className, children }: SpotlightGroupProps) {
    const frame = useRef(0);

    const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
        if (event.pointerType === 'touch') return;

        const container = event.currentTarget;
        const { clientX, clientY } = event;

        cancelAnimationFrame(frame.current);
        frame.current = requestAnimationFrame(() => {
            for (const element of container.querySelectorAll<HTMLElement>('.spot')) {
                const rect = element.getBoundingClientRect();

                element.style.setProperty('--mx', `${clientX - rect.left}px`);
                element.style.setProperty('--my', `${clientY - rect.top}px`);
            }
        });
    };

    return (
        <div className={`spot-group ${className ?? ''}`} onPointerMove={onPointerMove}>
            {children}
        </div>
    );
}
