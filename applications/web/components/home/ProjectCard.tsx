import Link from 'next/link';
import { FaGithub } from 'react-icons/fa';
import { LuArrowUpRight, LuGlobe, LuStar } from 'react-icons/lu';
import ProjectCover from '@/components/ui/ProjectCover';
import { formatYearRange } from '@/lib/format';
import { Project } from '@/types';

export type ProjectCardVariant = 'wide' | 'half' | 'third';

interface ProjectCardProps {
    project: Project;
    variant: ProjectCardVariant;
    priority?: boolean;
}

const MAX_TAGS: Record<ProjectCardVariant, number> = { wide: 7, half: 5, third: 4 };

export default function ProjectCard({ project, variant, priority = false }: ProjectCardProps) {
    const wide = variant === 'wide';
    const skills = project.skills ?? [];
    const shown = skills.slice(0, MAX_TAGS[variant]);
    const period = formatYearRange(project.started_at, project.finished_at);

    return (
        <article className={`spot card group flex h-full flex-col overflow-hidden ${wide ? 'md:flex-row' : ''}`}>
            <div
                className={`relative shrink-0 overflow-hidden border-line ${
                    wide ? 'aspect-[16/10] border-b md:aspect-auto md:min-h-[23rem] md:w-[58%] md:border-r md:border-b-0' : 'aspect-[16/10] border-b'
                }`}
            >
                <ProjectCover
                    project={project}
                    loading={priority ? 'eager' : 'lazy'}
                    className="absolute inset-0 size-full transition-transform duration-700 ease-out group-hover:scale-[1.045]"
                />
                {project.is_featured && (
                    <span className="chip absolute top-4 left-4 border-accent/40 bg-black/60 text-accent backdrop-blur-md">
                        <LuStar className="size-3" aria-hidden />
                        Destaque
                    </span>
                )}
            </div>

            <div className={`flex flex-1 flex-col ${wide ? 'p-6 sm:p-8 md:justify-center' : 'p-6'}`}>
                {period && <p className="font-mono text-xs text-subtle">{period}</p>}

                <h3 className={`mt-2 font-semibold tracking-[-0.025em] text-fg ${wide ? 'text-2xl sm:text-3xl' : 'text-xl'}`}>
                    <Link href={`/projects/${project.slug}`} className="outline-none after:absolute after:inset-0 after:z-[3] after:rounded-2xl focus-visible:after:outline-2 focus-visible:after:outline-accent-text">
                        {project.title}
                    </Link>
                    <LuArrowUpRight
                        className="ml-1.5 inline size-[0.9em] -translate-y-px text-subtle transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-1 group-hover:text-accent-text"
                        aria-hidden
                    />
                </h3>

                {project.short_description && (
                    <p className={`mt-3 leading-relaxed text-pretty text-muted ${wide ? 'line-clamp-4 text-base' : 'line-clamp-3 text-sm'}`}>
                        {project.short_description}
                    </p>
                )}

                {shown.length > 0 && (
                    <ul className="mt-5 flex flex-wrap gap-1.5">
                        {shown.map((skill) => (
                            <li key={skill.id} className="chip">
                                {skill.name}
                            </li>
                        ))}
                        {skills.length > shown.length && <li className="chip text-subtle">+{skills.length - shown.length}</li>}
                    </ul>
                )}

                {(project.repository_url || project.live_url) && (
                    <div className={`relative z-[4] flex flex-wrap gap-2 ${wide ? 'mt-7' : 'mt-auto pt-6'}`}>
                        {project.live_url && (
                            <a
                                href={project.live_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex h-9 items-center gap-2 rounded-lg border border-line px-3 font-mono text-xs text-muted transition-colors hover:border-accent-text/60 hover:text-accent-text"
                            >
                                <LuGlobe className="size-3.5" aria-hidden />
                                ao vivo
                            </a>
                        )}
                        {project.repository_url && (
                            <a
                                href={project.repository_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex h-9 items-center gap-2 rounded-lg border border-line px-3 font-mono text-xs text-muted transition-colors hover:border-accent-text/60 hover:text-accent-text"
                            >
                                <FaGithub className="size-3.5" aria-hidden />
                                código
                            </a>
                        )}
                    </div>
                )}
            </div>
        </article>
    );
}
