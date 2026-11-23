import SmartImage from '@/components/ui/SmartImage';
import { vars } from '@/lib/css';
import { hashString, initials } from '@/lib/format';
import { Project } from '@/types';

interface ProjectCoverProps {
    project: Pick<Project, 'title' | 'slug' | 'thumbnail_url'>;
    className?: string;
    loading?: 'lazy' | 'eager';
}

export default function ProjectCover({ project, className = '', loading = 'lazy' }: ProjectCoverProps) {
    const art = (
        <div className={`cover-art flex items-center justify-center ${className}`} style={vars({ '--h': hashString(project.slug) % 360 })}>
            <span className="relative font-mono text-6xl font-bold tracking-tighter text-fg/25 sm:text-7xl">
                {initials(project.title)}
            </span>
            <span className="absolute bottom-4 left-5 font-mono text-[11px] text-fg/45">~/projetos/{project.slug}</span>
        </div>
    );

    if (!project.thumbnail_url) return art;

    return (
        <SmartImage
            src={project.thumbnail_url}
            alt={`Capa do projeto ${project.title}`}
            loading={loading}
            className={`bg-surface-2 object-cover ${className}`}
            fallback={art}
        />
    );
}
