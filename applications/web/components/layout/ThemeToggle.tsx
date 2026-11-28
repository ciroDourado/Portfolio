'use client';

import { useLayoutEffect } from 'react';
import { LuMoon, LuSun } from 'react-icons/lu';
import { storeTheme, syncRootTheme, Theme } from '@/lib/theme';

type TransitionDocument = Document & {
    startViewTransition?: (callback: () => void) => { ready: Promise<void> };
};

export function toggleTheme(origin?: { x: number; y: number }) {
    const root = document.documentElement;
    const next: Theme = root.dataset.theme === 'light' ? 'dark' : 'light';

    const apply = () => {
        root.dataset.theme = next;
        storeTheme(next);
    };

    const doc = document as TransitionDocument;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!doc.startViewTransition || reduced) {
        apply();
        return;
    }

    const x = origin?.x ?? window.innerWidth / 2;
    const y = origin?.y ?? 0;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const transition = doc.startViewTransition(apply);

    transition.ready
        .then(() => {
            root.animate(
                { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
                { duration: 520, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' },
            );
        })
        .catch(() => {});
}

export default function ThemeToggle() {
    useLayoutEffect(() => {
        syncRootTheme();
    }, []);

    return (
        <button
            type="button"
            onClick={(event) => {
                const rect = event.currentTarget.getBoundingClientRect();
                toggleTheme({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
            }}
            className="icon-btn"
            aria-label="Alternar entre tema claro e escuro"
            title="Alternar tema"
        >
            <LuSun className="size-4 light:hidden" aria-hidden />
            <LuMoon className="hidden size-4 light:block" aria-hidden />
        </button>
    );
}
