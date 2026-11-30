export interface SkillCategoryRef {
    name: string;
    slug: string;
    order: number;
}

export interface Skill {
    id: string;
    name: string;
    slug: string;
    icon_url: string | null;
    proficiency_level: number;
    is_highlight: boolean;
    category?: SkillCategoryRef;
}

export interface SkillCategory {
    name: string;
    slug: string;
    order: number;
    skills?: Skill[] | null;
}

export interface Project {
    id: string;
    title: string;
    slug: string;
    short_description: string | null;
    content: string | null;
    repository_url: string | null;
    live_url: string | null;
    thumbnail_url: string | null;
    started_at: string | null;
    finished_at: string | null;
    is_featured: boolean;
    skills: Skill[] | null;
}

export interface Experience {
    id: string;
    company_name: string;
    role: string;
    description: string | null;
    results: string[] | null;
    start_date: string;
    end_date: string | null;
    is_current: boolean;
}

export interface Profile {
    id: string;
    name: string;
    headline: string;
    location: string | null;
    email: string | null;
    bio: string | null;
    avatar_url: string | null;
    github_url: string | null;
    linkedin_url: string | null;
    cv_url: string | null;
}

export interface Education {
    id: string;
    institution: string;
    course: string;
    description: string | null;
    start_date: string;
    end_date: string | null;
    is_current: boolean;
}

export interface Language {
    id: string;
    name: string;
    level: string;
    description: string | null;
    order: number;
}

export interface Course {
    id: string;
    title: string;
    issuer: string;
    description: string | null;
    workload_minutes: number | null;
    completed_at: string | null;
    credential_id: string | null;
    credential_url: string | null;
    certificate_url: string | null;
}

export interface SoftSkill {
    id: string;
    title: string;
    icon: string;
    description: string;
    order: number;
}
