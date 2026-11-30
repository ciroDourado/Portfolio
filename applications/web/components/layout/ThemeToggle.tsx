'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { IconType } from 'react-icons';
import { LuCheck, LuMonitor, LuMoon, LuSun } from 'react-icons/lu';
import {
    applyPreference,
    getActivePreference,
    getDefaultPreference,
    resolveTheme,
    storePreference,
    subscribePreference,
    syncRootTheme,
    ThemePreference,
    watchTheme,
} from '@/lib/theme';

type TransitionDocument = Document & {
    startViewTransition?: (callback: () => void) => { ready: Promise<void> };
};

export const themeOptions: { value: ThemePreference; label: string; icon: IconType }[] = [
    { value: 'light', label: 'Claro', icon: LuSun },
    { value: 'dark', label: 'Escuro', icon: LuMoon },
    { value: 'system', label: 'Sistema', icon: LuMonitor },
];

export function selectTheme(preference: ThemePreference, origin?: { x: number; y: number }) {
    const root = document.documentElement;

    const apply = () => {
        applyPreference(preference);
        storePreference(preference);
    };

    const doc = document as TransitionDocument;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const unchanged = resolveTheme(preference) === root.dataset.theme;

    if (unchanged || !doc.startViewTransition || reduced) {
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
    const [open, setOpen] = useState(false);
    const preference = useSyncExternalStore(subscribePreference, getActivePreference, getDefaultPreference);
    const containerRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const menuId = useId();

    useLayoutEffect(() => {
        syncRootTheme();
    }, []);

    useEffect(() => watchTheme(), []);

    useEffect(() => {
        if (!open) return;

        menuRef.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus();

        const onPointerDown = (event: PointerEvent) => {
            if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
        };

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key !== 'Escape') return;

            setOpen(false);
            buttonRef.current?.focus();
        };

        document.addEventListener('pointerdown', onPointerDown);
        document.addEventListener('keydown', onKeyDown);

        return () => {
            document.removeEventListener('pointerdown', onPointerDown);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [open]);

    const onMenuKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        const items = [...event.currentTarget.querySelectorAll<HTMLElement>('[role="menuitemradio"]')];
        const current = items.indexOf(document.activeElement as HTMLElement);
        let next = -1;

        if (event.key === 'ArrowDown') next = (current + 1) % items.length;
        else if (event.key === 'ArrowUp') next = (current - 1 + items.length) % items.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = items.length - 1;
        else if (event.key === 'Tab') setOpen(false);

        if (next < 0) return;

        event.preventDefault();
        items[next]?.focus();
    };

    const choose = (value: ThemePreference) => {
        const rect = buttonRef.current?.getBoundingClientRect();

        setOpen(false);
        buttonRef.current?.focus();
        selectTheme(value, rect ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 } : undefined);
    };

    return (
        <div ref={containerRef} className="relative">
            <button
                ref={buttonRef}
                type="button"
                onClick={() => setOpen((value) => !value)}
                className="icon-btn"
                aria-label="Escolher tema"
                aria-haspopup="menu"
                aria-expanded={open}
                aria-controls={open ? menuId : undefined}
                title="Tema"
            >
                <LuSun className="hidden size-4 pref-light:block" aria-hidden />
                <LuMoon className="hidden size-4 pref-dark:block" aria-hidden />
                <LuMonitor className="hidden size-4 pref-system:block" aria-hidden />
            </button>

            {open && (
                <div
                    ref={menuRef}
                    id={menuId}
                    role="menu"
                    aria-label="Tema"
                    onKeyDown={onMenuKeyDown}
                    className="absolute top-full right-0 z-10 mt-2 w-40 rounded-xl border border-line-strong bg-surface p-1 shadow-[0_18px_40px_-16px_rgb(0_0_0/0.45)] animate-[pop-in_0.16s_ease-out]"
                >
                    {themeOptions.map((option) => {
                        const Icon = option.icon;
                        const checked = option.value === preference;

                        return (
                            <button
                                key={option.value}
                                type="button"
                                role="menuitemradio"
                                aria-checked={checked}
                                onClick={() => choose(option.value)}
                                className={`flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm -outline-offset-2 transition-colors duration-150 hover:bg-fg/[0.07] hover:text-fg ${
                                    checked ? 'text-fg' : 'text-muted'
                                }`}
                            >
                                <Icon className={`size-4 ${checked ? 'text-accent-text' : ''}`} aria-hidden />
                                <span className="flex-1 text-left">{option.label}</span>
                                {checked && <LuCheck className="size-3.5 text-accent-text" aria-hidden />}
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
