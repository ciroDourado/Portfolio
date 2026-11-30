import { pad } from '@/lib/format';
import { Profile } from '@/types';

export const site = {
    name: 'Ciro Oliveira',
    email: 'ciro.brz@gmail.com',
    repositoryUrl: 'https://github.com/ciroDourado/Portfolio',
    description:
        'Explore meu portfólio profissional com experiências detalhadas, projetos realizados e stack de tecnologias dominadas. Conheça minha trajetória e entre em contato para oportunidades de colaboração.',
};

export const sections = [
    { id: 'projects', label: 'Projetos' },
    { id: 'stack', label: 'Stack' },
    { id: 'journey', label: 'Jornada' },
    { id: 'education', label: 'Formação' },
    { id: 'beyond', label: 'Além do código' },
    { id: 'contact', label: 'Contato' },
] as const;

export type Section = (typeof sections)[number];

export type SectionId = Section['id'];

export type SectionVisibility = Record<SectionId, boolean>;

export function getVisibleSections(visible: SectionVisibility): Section[] {
    return sections.filter((section) => visible[section.id]);
}

export function numberSections(visible: SectionVisibility): Record<SectionId, string> {
    const numbers = {} as Record<SectionId, string>;
    let count = 0;

    for (const { id } of sections) {
        numbers[id] = visible[id] ? pad(++count) : '';
    }

    return numbers;
}

export interface SocialLink {
    kind: 'github' | 'linkedin' | 'email' | 'cv';
    label: string;
    href: string;
}

export function getSiteUrl(): string {
    const fallback = 'http://localhost:3000';
    const value = process.env.SITE_URL;

    if (!value) return fallback;

    try {
        return new URL(value).origin;
    } catch {
        return fallback;
    }
}

export function getHandle(profile: Profile | null): string {
    const source = profile?.name?.trim() || site.name;
    const first = source.split(/\s+/)[0] ?? '';
    const handle = first
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '');

    return handle || 'dev';
}

export function getContactEmail(profile: Profile | null): string {
    return profile?.email?.trim() || site.email;
}

export function getSocialLinks(profile: Profile | null): SocialLink[] {
    const links: SocialLink[] = [];

    if (profile?.github_url) links.push({ kind: 'github', label: 'GitHub', href: profile.github_url });
    if (profile?.linkedin_url) links.push({ kind: 'linkedin', label: 'LinkedIn', href: profile.linkedin_url });
    links.push({ kind: 'email', label: 'E-mail', href: `mailto:${getContactEmail(profile)}` });
    if (profile?.cv_url) links.push({ kind: 'cv', label: 'Currículo', href: profile.cv_url });

    return links;
}
