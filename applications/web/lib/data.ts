import { cache } from 'react';
import { fetchAPI } from '@/lib/api';
import { Experience, Profile, Project, SkillCategory, SoftSkill } from '@/types';

async function load<T>(endpoint: string, fallback: T, label: string): Promise<T> {
    try {
        const data = await fetchAPI<T | null>(endpoint);
        return data ?? fallback;
    } catch (error) {
        console.error(`Falha ao carregar ${label}:`, error);
        return fallback;
    }
}

export const getProfile = cache(() => load<Profile | null>('/profile', null, 'perfil'));

export const getProjects = cache(async () => {
    const projects = await load<Project[]>('/projects', [], 'projetos');

    return projects
        .map((project, index) => ({ project, index }))
        .sort((a, b) => Number(b.project.is_featured) - Number(a.project.is_featured) || a.index - b.index)
        .map(({ project }) => project);
});

export const getProject = cache((slug: string) =>
    load<Project | null>(`/projects/${encodeURIComponent(slug)}`, null, `projeto ${slug}`),
);

export const getExperiences = cache(() => load<Experience[]>('/experiences', [], 'experiências'));

export const getSkillCategories = cache(async () => {
    const categories = await load<SkillCategory[]>('/skills', [], 'habilidades');

    return categories.filter((category) => (category.skills?.length ?? 0) > 0);
});

export const getSoftSkills = cache(() => load<SoftSkill[]>('/soft-skills', [], 'soft skills'));
