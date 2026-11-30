'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { IconType } from 'react-icons';
import toast from 'react-hot-toast';
import { FaGithub, FaLinkedinIn } from 'react-icons/fa';
import {
    LuArrowDown,
    LuArrowUp,
    LuCopy,
    LuCornerDownLeft,
    LuFileText,
    LuFolderGit2,
    LuHash,
    LuHouse,
    LuMail,
    LuNetwork,
    LuSearch,
} from 'react-icons/lu';
import { selectTheme, themeOptions } from '@/components/layout/ThemeToggle';
import { needsDocumentNavigation } from '@/lib/navigation';
import { Section, SocialLink } from '@/lib/site';
import type { ThemePreference } from '@/lib/theme';

export interface PaletteProject {
    title: string;
    slug: string;
}

interface Command {
    id: string;
    group: string;
    label: string;
    hint?: string;
    keywords?: string;
    icon: IconType;
    run: () => void;
}

interface CommandPaletteProps {
    open: boolean;
    focusSearch: boolean;
    onClose: () => void;
    projects: PaletteProject[];
    socialLinks: SocialLink[];
    sections: Section[];
    email: string;
}

const socialIcons: Record<SocialLink['kind'], IconType> = {
    github: FaGithub,
    linkedin: FaLinkedinIn,
    email: LuMail,
    cv: LuFileText,
};

const themeLabels: Record<ThemePreference, string> = {
    light: 'Tema claro',
    dark: 'Tema escuro',
    system: 'Tema do sistema',
};

const normalize = (value: string) =>
    value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();

export default function CommandPalette({ open, focusSearch, onClose, projects, socialLinks, sections, email }: CommandPaletteProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = dialogRef.current;

        if (!dialog) return;
        if (open && !dialog.open) dialog.showModal();
        if (!open && dialog.open) dialog.close();
    }, [open]);

    return (
        <dialog
            ref={dialogRef}
            onClose={onClose}
            onClick={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
            aria-label="Paleta de comandos"
            className="mx-auto mt-[12vh] w-[calc(100%-1.5rem)] max-w-xl overflow-hidden rounded-2xl outline-none border border-line-strong bg-surface p-0 text-fg shadow-[0_40px_80px_-20px_rgb(0_0_0/0.7)] backdrop:bg-black/60 backdrop:backdrop-blur-sm open:animate-[pop-in_0.18s_ease-out]"
        >
            {open && (
                <PaletteContent
                    focusSearch={focusSearch}
                    onClose={onClose}
                    projects={projects}
                    socialLinks={socialLinks}
                    sections={sections}
                    email={email}
                />
            )}
        </dialog>
    );
}

function PaletteContent({ focusSearch, onClose, projects, socialLinks, sections, email }: Omit<CommandPaletteProps, 'open'>) {
    const router = useRouter();
    const [query, setQuery] = useState('');
    const [activeIndex, setActiveIndex] = useState(0);

    const commands = useMemo<Command[]>(() => {
        const go = (href: string) => () => {
            onClose();

            if (needsDocumentNavigation(href)) window.location.assign(href);
            else router.push(href);
        };
        const openExternal = (href: string) => () => {
            onClose();
            if (href.startsWith('mailto:')) {
                window.location.href = href;
                return;
            }
            window.open(href, '_blank', 'noopener,noreferrer');
        };

        const list: Command[] = [
            { id: 'home', group: 'Navegação', label: 'Início', hint: '/', icon: LuHouse, run: go('/') },
            ...sections.map((section) => ({
                id: `section-${section.id}`,
                group: 'Navegação',
                label: section.label,
                hint: `#${section.id}`,
                icon: LuHash,
                run: go(`/#${section.id}`),
            })),
            {
                id: 'architecture',
                group: 'Navegação',
                label: 'Arquitetura do sistema',
                hint: '/architecture',
                keywords: 'stack como foi feito diagrama go laravel',
                icon: LuNetwork,
                run: go('/architecture'),
            },
            ...projects.map((project) => ({
                id: `project-${project.slug}`,
                group: 'Projetos',
                label: project.title,
                hint: `/projects/${project.slug}`,
                keywords: project.slug,
                icon: LuFolderGit2,
                run: go(`/projects/${project.slug}`),
            })),
            ...socialLinks.map((link) => ({
                id: `link-${link.kind}`,
                group: 'Links',
                label: link.kind === 'email' ? 'Enviar e-mail' : link.label,
                hint: link.kind === 'email' ? email : undefined,
                keywords: `${link.kind} contato curriculo cv resume`,
                icon: socialIcons[link.kind],
                run: openExternal(link.href),
            })),
            {
                id: 'copy-email',
                group: 'Ações',
                label: 'Copiar e-mail',
                hint: email,
                keywords: 'contato clipboard',
                icon: LuCopy,
                run: () => {
                    onClose();
                    navigator.clipboard
                        .writeText(email)
                        .then(() => toast.success('E-mail copiado!'))
                        .catch(() => toast.error('Não foi possível copiar.'));
                },
            },
            ...themeOptions.map((option) => ({
                id: `theme-${option.value}`,
                group: 'Ações',
                label: themeLabels[option.value],
                keywords: 'dark light system tema modo aparência automático',
                icon: option.icon,
                run: () => {
                    onClose();
                    selectTheme(option.value);
                },
            })),
        ];

        return list;
    }, [email, onClose, projects, router, sections, socialLinks]);

    const filtered = useMemo(() => {
        const term = normalize(query.trim());

        if (!term) return commands;

        return commands.filter((command) =>
            normalize(`${command.label} ${command.group} ${command.hint ?? ''} ${command.keywords ?? ''}`).includes(term),
        );
    }, [commands, query]);

    const groups = useMemo(() => {
        const map = new Map<string, { command: Command; index: number }[]>();

        filtered.forEach((command, index) => {
            const items = map.get(command.group) ?? [];
            items.push({ command, index });
            map.set(command.group, items);
        });

        return [...map.entries()];
    }, [filtered]);

    const move = (index: number) => {
        setActiveIndex(index);
        const target = filtered[index];

        if (target) document.getElementById(`palette-${target.id}`)?.scrollIntoView({ block: 'nearest' });
    };

    const onKeyDown = (event: React.KeyboardEvent) => {
        if (filtered.length === 0) return;

        if (event.key === 'ArrowDown') {
            event.preventDefault();
            move((activeIndex + 1) % filtered.length);
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            move((activeIndex - 1 + filtered.length) % filtered.length);
        } else if (event.key === 'Enter') {
            event.preventDefault();
            filtered[activeIndex]?.run();
        }
    };

    const active = filtered[activeIndex];

    return (
        <div className="flex flex-col outline-none" tabIndex={focusSearch ? undefined : -1} onKeyDown={onKeyDown}>
            <div className="flex items-center gap-3 border-b border-line px-4">
                <LuSearch className="size-4 shrink-0 text-subtle" aria-hidden />
                <input
                    autoFocus={focusSearch}
                    tabIndex={focusSearch ? undefined : -1}
                    value={query}
                    onChange={(event) => {
                        setQuery(event.target.value);
                        setActiveIndex(0);
                    }}
                    placeholder="Buscar seções, projetos, links…"
                    role="combobox"
                    aria-expanded
                    aria-controls="palette-list"
                    aria-activedescendant={active ? `palette-${active.id}` : undefined}
                    aria-label="Buscar"
                    autoComplete="off"
                    spellCheck={false}
                    className="h-14 w-full bg-transparent text-[15px] text-fg outline-none placeholder:text-subtle"
                />
                <kbd className="kbd">esc</kbd>
            </div>

            <ul id="palette-list" role="listbox" aria-label="Comandos" className="max-h-[min(54vh,25rem)] overflow-y-auto overscroll-contain p-2">
                {groups.map(([group, items]) => (
                    <li key={group} role="presentation">
                        <p className="px-3 pt-3 pb-1.5 font-mono text-[10px] tracking-[0.18em] text-subtle uppercase">{group}</p>
                        <ul role="group" aria-label={group}>
                            {items.map(({ command, index }) => {
                                const Icon = command.icon;
                                const isActive = index === activeIndex;

                                return (
                                    <li
                                        key={command.id}
                                        id={`palette-${command.id}`}
                                        role="option"
                                        aria-selected={isActive}
                                        onPointerMove={() => {
                                            if (!isActive) setActiveIndex(index);
                                        }}
                                        onClick={command.run}
                                        className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                                            isActive ? 'bg-fg/[0.07] text-fg' : 'text-muted'
                                        }`}
                                    >
                                        <Icon className={`size-4 shrink-0 ${isActive ? 'text-accent-text' : ''}`} aria-hidden />
                                        <span className="min-w-0 flex-1 truncate">{command.label}</span>
                                        {command.hint && (
                                            <span className="hidden max-w-[45%] truncate font-mono text-[11px] text-subtle sm:block">
                                                {command.hint}
                                            </span>
                                        )}
                                        <LuCornerDownLeft
                                            className={`size-3.5 shrink-0 text-subtle ${isActive ? 'opacity-100' : 'opacity-0'}`}
                                            aria-hidden
                                        />
                                    </li>
                                );
                            })}
                        </ul>
                    </li>
                ))}
                {filtered.length === 0 && (
                    <li className="px-3 py-10 text-center text-sm text-muted">Nada encontrado para “{query}”.</li>
                )}
            </ul>

            <div className="flex items-center border-t border-line px-4 py-2.5 font-mono text-[11px] text-subtle">
                <span className="flex items-center gap-1.5 pointer-coarse:hidden">
                    <kbd className="kbd">
                        <LuArrowUp className="size-3" aria-hidden />
                    </kbd>
                    <kbd className="kbd">
                        <LuArrowDown className="size-3" aria-hidden />
                    </kbd>
                    navegar
                    <kbd className="kbd ml-2">
                        <LuCornerDownLeft className="size-3" aria-hidden />
                    </kbd>
                    abrir
                </span>
                <span className="ml-auto">
                    {filtered.length} {filtered.length === 1 ? 'resultado' : 'resultados'}
                </span>
            </div>
        </div>
    );
}
