'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { LuCommand, LuMenu, LuSearch } from 'react-icons/lu';
import CommandPalette, { PaletteProject } from '@/components/layout/CommandPalette';
import ThemeToggle from '@/components/layout/ThemeToggle';
import { Section, SocialLink } from '@/lib/site';

interface NavbarProps {
    handle: string;
    email: string;
    socialLinks: SocialLink[];
    sections: Section[];
    projects: PaletteProject[];
}

const subscribeScroll = (callback: () => void) => {
    window.addEventListener('scroll', callback, { passive: true });

    return () => window.removeEventListener('scroll', callback);
};
const getScrolled = () => window.scrollY > 16;
const getServerScrolled = () => false;

const subscribeNothing = () => () => {};
const getIsMac = () => /mac|iphone|ipad/i.test(navigator.userAgent);
const getServerIsMac = () => false;

export default function Navbar({ handle, email, socialLinks, sections, projects }: NavbarProps) {
    const pathname = usePathname();
    const isHome = pathname === '/';
    const scrolled = useSyncExternalStore(subscribeScroll, getScrolled, getServerScrolled);
    const isMac = useSyncExternalStore(subscribeNothing, getIsMac, getServerIsMac);
    const [palette, setPalette] = useState<'closed' | 'search' | 'menu'>('closed');
    const [visibleSection, setVisibleSection] = useState<string | null>(null);

    const closePalette = useCallback(() => setPalette('closed'), []);

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
                event.preventDefault();
                setPalette((value) => (value === 'closed' ? 'search' : 'closed'));
            }
        };

        window.addEventListener('keydown', onKeyDown);

        return () => window.removeEventListener('keydown', onKeyDown);
    }, []);

    useEffect(() => {
        if (!isHome) return;

        const visible = new Set<string>();
        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (entry.isIntersecting) visible.add(entry.target.id);
                    else visible.delete(entry.target.id);
                }

                const current = sections.find((section) => visible.has(section.id));
                setVisibleSection(current ? current.id : null);
            },
            { rootMargin: '-40% 0px -55% 0px' },
        );

        for (const section of sections) {
            const element = document.getElementById(section.id);

            if (element) observer.observe(element);
        }

        return () => observer.disconnect();
    }, [isHome, sections]);

    const navSections = sections.filter((section) => section.id !== 'beyond');
    const activeSection = isHome ? visibleSection : pathname.startsWith('/projects') ? 'projects' : null;
    const isArchitecture = pathname.startsWith('/architecture');

    const linkClass = (active: boolean) =>
        `relative rounded-lg px-3 py-2 text-sm transition-colors duration-200 ${
            active ? 'text-fg' : 'text-muted hover:text-fg'
        }`;

    const indicator = (
        <span aria-hidden className="absolute inset-x-3 -bottom-px h-px bg-linear-to-r from-transparent via-accent-text to-transparent" />
    );

    return (
        <>
            <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5">
                <nav
                    aria-label="Principal"
                    className={`mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 rounded-2xl border pr-2 pl-4 transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300 ${
                        scrolled
                            ? 'border-line bg-bg/75 shadow-[0_12px_40px_-18px_rgb(0_0_0/0.55)] backdrop-blur-xl'
                            : 'border-transparent bg-transparent'
                    }`}
                >
                    <Link href="/" className="flex items-center font-mono text-sm font-semibold tracking-tight text-fg" aria-label="Início">
                        <span className="text-accent-text">~/</span>
                        {handle}
                        <span className="cursor-block" aria-hidden />
                    </Link>

                    <ul className="hidden items-center md:flex">
                        {navSections.map((section) => {
                            const active = activeSection === section.id;

                            return (
                                <li key={section.id}>
                                    {isHome ? (
                                        <a href={`#${section.id}`} className={linkClass(active)} aria-current={active ? 'true' : undefined}>
                                            {section.label}
                                            {active && indicator}
                                        </a>
                                    ) : (
                                        <Link href={`/#${section.id}`} className={linkClass(active)} aria-current={active ? 'true' : undefined}>
                                            {section.label}
                                            {active && indicator}
                                        </Link>
                                    )}
                                </li>
                            );
                        })}
                        <li>
                            <Link href="/architecture" className={linkClass(isArchitecture)} aria-current={isArchitecture ? 'page' : undefined}>
                                Arquitetura
                                {isArchitecture && indicator}
                            </Link>
                        </li>
                    </ul>

                    <div className="flex items-center gap-1.5">
                        <button
                            type="button"
                            onClick={() => setPalette('search')}
                            className="hidden h-10 cursor-pointer items-center gap-2 rounded-xl border border-line bg-surface pr-2 pl-3 text-sm text-muted transition-colors duration-200 hover:border-line-strong hover:text-fg sm:flex"
                            aria-label="Abrir paleta de comandos"
                        >
                            <LuSearch className="size-3.5" aria-hidden />
                            <span className="hidden lg:inline">Buscar</span>
                            <span className="flex items-center gap-1" aria-hidden>
                                <kbd className="kbd">{isMac ? <LuCommand className="size-2.5" /> : 'Ctrl'}</kbd>
                                <kbd className="kbd">K</kbd>
                            </span>
                        </button>
                        <ThemeToggle />
                        <button
                            type="button"
                            onClick={(event) => {
                                const pointerType = (event.nativeEvent as PointerEvent).pointerType;
                                const touch = pointerType
                                    ? pointerType === 'touch'
                                    : window.matchMedia('(pointer: coarse)').matches;
                                setPalette(touch ? 'menu' : 'search');
                            }}
                            className="icon-btn sm:hidden"
                            aria-label="Abrir menu"
                        >
                            <LuMenu className="size-4" aria-hidden />
                        </button>
                    </div>
                </nav>
            </header>

            <CommandPalette
                open={palette !== 'closed'}
                focusSearch={palette !== 'menu'}
                onClose={closePalette}
                projects={projects}
                socialLinks={socialLinks}
                sections={sections}
                email={email}
            />
        </>
    );
}
