import { cache } from 'react';
import { ApiError, fetchAPI } from '@/lib/api';
import type { SectionVisibility } from '@/lib/site';
import { Course, Education, Experience, Language, Profile, Project, SkillCategory, SoftSkill } from '@/types';

export type ProfileIssue = { kind: 'missing' } | { kind: 'error'; status: number } | { kind: 'offline' };

interface Loaded<T> {
    data: T;
    ok: boolean;
    errorStatus: number | null;
}

async function request<T>(endpoint: string, fallback: T, label: string): Promise<Loaded<T>> {
    try {
        const data = await fetchAPI<T | null>(endpoint);
        return { data: data ?? fallback, ok: true, errorStatus: null };
    } catch (error) {
        console.error(`Falha ao carregar ${label}:`, error);
        return { data: fallback, ok: false, errorStatus: error instanceof ApiError ? error.status : null };
    }
}

async function load<T>(endpoint: string, fallback: T, label: string): Promise<T> {
    return (await request(endpoint, fallback, label)).data;
}

const requestProfile = cache(() => request<Profile | null>('/profile', null, 'perfil'));

const requestProjects = cache(() => request<Project[]>('/projects', [], 'projetos'));

export const getProfile = cache(async () => (await requestProfile()).data);

export const getProfileIssue = cache(async (): Promise<ProfileIssue | null> => {
    const [profile, projects] = await Promise.all([requestProfile(), requestProjects()]);

    if (profile.data) return null;
    if (profile.ok) return { kind: 'missing' };
    if (profile.errorStatus === null) return { kind: 'offline' };
    if (projects.ok) return { kind: 'missing' };

    return { kind: 'error', status: profile.errorStatus };
});

export const getProjects = cache(async () => {
    const { data: projects } = await requestProjects();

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

export const getEducation = cache(() => load<Education[]>('/education', [], 'formação'));

export const getLanguages = cache(() => load<Language[]>('/languages', [], 'idiomas'));

export const getCourses = cache(() => load<Course[]>('/courses', [], 'cursos'));

export const getSectionVisibility = cache(async (): Promise<SectionVisibility> => {
    const [categories, experiences, softSkills, education, languages, courses] = await Promise.all([
        getSkillCategories(),
        getExperiences(),
        getSoftSkills(),
        getEducation(),
        getLanguages(),
        getCourses(),
    ]);

    return {
        projects: true,
        stack: categories.length > 0,
        journey: experiences.length > 0,
        education: education.length + languages.length + courses.length > 0,
        beyond: softSkills.length > 0,
        contact: true,
    };
});
