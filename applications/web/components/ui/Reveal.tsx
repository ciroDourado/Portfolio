'use client';

import { useEffect, useRef } from 'react';
import type { ElementType } from 'react';
import { vars } from '@/lib/css';

let sharedObserver: IntersectionObserver | null = null;

function getObserver(): IntersectionObserver {
    if (sharedObserver) return sharedObserver;

    sharedObserver = new IntersectionObserver(
        (entries) => {
            for (const entry of entries) {
                if (!entry.isIntersecting) continue;

                entry.target.classList.add('is-visible');
                sharedObserver?.unobserve(entry.target);
            }
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0 },
    );

    return sharedObserver;
}

interface RevealProps {
    as?: 'div' | 'li' | 'section' | 'article' | 'span' | 'p';
    delay?: number;
    className?: string;
    children: React.ReactNode;
}

export default function Reveal({ as = 'div', delay = 0, className, children }: RevealProps) {
    const ref = useRef<HTMLElement>(null);
    const Tag = as as ElementType;

    useEffect(() => {
        const element = ref.current;

        if (!element) return;

        const observer = getObserver();
        observer.observe(element);

        return () => observer.unobserve(element);
    }, []);

    return (
        <Tag ref={ref} data-reveal="" className={className} style={delay ? vars({ '--reveal-delay': `${delay}ms` }) : undefined}>
            {children}
        </Tag>
    );
}
