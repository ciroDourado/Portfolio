import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FaGithub } from 'react-icons/fa';
import { LuArrowLeft, LuArrowRight, LuArrowUpRight, LuStar } from 'react-icons/lu';
import ProjectCover from '@/components/ui/ProjectCover';
import { vars } from '@/lib/css';
import { getProject, getProjects } from '@/lib/data';
import { formatPeriod, hasContent } from '@/lib/format';
import { getSiteUrl } from '@/lib/site';
import { Project, Skill } from '@/types';

export const dynamic = 'force-dynamic';

interface PageProps {
    params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { slug } = await params;
    const siteUrl = getSiteUrl();
    const project = await getProject(slug);

    if (!project) {
        return {
            title: 'Projeto não encontrado',
        };
    }

    const description = project.short_description ?? undefined;

    return {
        title: `${project.title} | Portfolio Ciro Oliveira`,
        description,
        alternates: { canonical: `/projects/${project.slug}` },
        openGraph: {
            title: project.title,
            description,
            url: `${siteUrl}/projects/${project.slug}`,
            images: project.thumbnail_url
                ? [
                      {
                          url: project.thumbnail_url,
                          width: 1200,
                          height: 630,
                          alt: project.title,
                      },
                  ]
                : undefined,
            type: 'website',
        },
        twitter: {
            card: project.thumbnail_url ? 'summary_large_image' : 'summary',
            title: project.title,
            description,
            images: project.thumbnail_url ? [project.thumbnail_url] : undefined,
        },
    };
}

function groupSkills(skills: Skill[]): { name: string; order: number; skills: Skill[] }[] {
    const groups = new Map<string, { name: string; order: number; skills: Skill[] }>();

    for (const skill of skills) {
        const key = skill.category?.slug ?? '';
        const group = groups.get(key) ?? { name: skill.category?.name ?? 'Tecnologias', order: skill.category?.order ?? 999, skills: [] };

        group.skills.push(skill);
        groups.set(key, group);
    }

    return [...groups.values()].sort((a, b) => a.order - b.order);
}

function getHost(url: string): string {
    try {
        return new URL(url).host.replace(/^www\./, '');
    } catch {
        return url;
    }
}

export default async function ProjectDetails({ params }: PageProps) {
    const { slug } = await params;
    const [project, projects] = await Promise.all([getProject(slug), getProjects()]);

    if (!project) {
        notFound();
    }

    const skills = project.skills ?? [];
    const groups = groupSkills(skills);
    const ongoing = Boolean(project.started_at) && !project.finished_at;
    const period = formatPeriod(project.started_at, project.finished_at, ongoing);
    const hasBody = hasContent(project.content);
    const index = projects.findIndex((item: Project) => item.slug === project.slug);
    const next = projects.length > 1 && index >= 0 ? projects[(index + 1) % projects.length] : null;

    const details = (
        <>
            {groups.length > 0 && (
                <div>
                    <h2 className="font-mono text-[11px] tracking-[0.18em] text-subtle uppercase">Stack</h2>
                    <div className="mt-4 space-y-4">
                        {groups.map((group) => (
                            <div key={group.name}>
                                <p className="text-xs text-muted">{group.name}</p>
                                <ul className="mt-2 flex flex-wrap gap-1.5">
                                    {group.skills.map((skill) => (
                                        <li key={skill.id} className="chip">
                                            {skill.name}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {period && (
                <div>
                    <h2 className="font-mono text-[11px] tracking-[0.18em] text-subtle uppercase">Período</h2>
                    <p className="mt-3 text-sm text-fg">{period}</p>
                </div>
            )}

            {(project.live_url || project.repository_url) && (
                <div>
                    <h2 className="font-mono text-[11px] tracking-[0.18em] text-subtle uppercase">Links</h2>
                    <ul className="mt-3 space-y-2 text-sm">
                        {project.live_url && (
                            <li>
                                <a href={project.live_url} target="_blank" rel="noopener noreferrer" className="link-underline inline-flex items-center gap-1.5">
                                    {getHost(project.live_url)}
                                    <LuArrowUpRight className="size-3.5 text-subtle" aria-hidden />
                                </a>
                            </li>
                        )}
                        {project.repository_url && (
                            <li>
                                <a
                                    href={project.repository_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="link-underline inline-flex items-center gap-1.5"
                                >
                                    Repositório
                                    <LuArrowUpRight className="size-3.5 text-subtle" aria-hidden />
                                </a>
                            </li>
                        )}
                    </ul>
                </div>
            )}
        </>
    );

    return (
        <main id="main" className="relative isolate overflow-x-clip">
            <div aria-hidden className="page-grid absolute inset-x-0 top-0 -z-10 h-[40rem]" />
            <div
                aria-hidden
                className="absolute top-[-16rem] right-[-10rem] -z-10 size-[38rem] rounded-full bg-accent opacity-[0.12] blur-[120px] light:opacity-40"
            />

            <div className="shell pt-32 pb-24 sm:pt-36 sm:pb-32">
                <Link
                    href="/#projects"
                    className="hero-in group inline-flex items-center gap-2 font-mono text-xs text-muted transition-colors hover:text-fg"
                    style={vars({ '--i': 0 })}
                >
                    <LuArrowLeft className="size-3.5 transition-transform duration-300 group-hover:-translate-x-1" aria-hidden />
                    Voltar para Projetos
                </Link>

                <header className="mt-10 max-w-4xl">
                    <p className="hero-in eyebrow flex-wrap" style={vars({ '--i': 1 })}>
                        <span className="text-accent-text">projeto</span>
                        {period && (
                            <>
                                <span aria-hidden className="h-px w-8 bg-line-strong" />
                                <span className="tracking-normal normal-case">{period}</span>
                            </>
                        )}
                        {project.is_featured && (
                            <span className="chip chip-accent tracking-normal normal-case">
                                <LuStar className="size-3" aria-hidden />
                                Destaque
                            </span>
                        )}
                    </p>

                    <h1
                        className="hero-in mt-6 text-[clamp(2.5rem,6.6vw,5rem)] leading-[0.98] font-semibold tracking-[-0.045em] text-balance"
                        style={vars({ '--i': 2 })}
                    >
                        {project.title}
                    </h1>

                    {project.short_description && (
                        <p
                            className="hero-in mt-7 max-w-2xl text-lg leading-relaxed text-pretty whitespace-pre-line text-muted sm:text-xl"
                            style={vars({ '--i': 3 })}
                        >
                            {project.short_description}
                        </p>
                    )}

                    {(project.live_url || project.repository_url) && (
                        <div className="hero-in mt-9 flex flex-wrap gap-3" style={vars({ '--i': 4 })}>
                            {project.live_url && (
                                <a href={project.live_url} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                                    Ver Projeto
                                    <LuArrowUpRight className="size-4" aria-hidden />
                                </a>
                            )}
                            {project.repository_url && (
                                <a href={project.repository_url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
                                    <FaGithub className="size-4" aria-hidden />
                                    GitHub
                                </a>
                            )}
                        </div>
                    )}
                </header>

                <div
                    className="hero-in relative mt-14 overflow-hidden rounded-3xl border border-line-strong bg-surface shadow-[0_50px_100px_-40px_rgb(0_0_0/0.7)]"
                    style={vars({ '--i': 5 })}
                >
                    <ProjectCover project={project} loading="eager" className="aspect-[16/9] w-full" />
                </div>

                {hasBody ? (
                    <div className="mt-16 grid grid-cols-1 gap-14 lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-16">
                        <article
                            className="prose prose-theme max-w-none min-w-0 sm:prose-lg"
                            dangerouslySetInnerHTML={{ __html: project.content ?? '' }}
                        />
                        <aside className="space-y-9 border-t border-line pt-9 lg:sticky lg:top-28 lg:self-start lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
                            {details}
                        </aside>
                    </div>
                ) : (
                    <div className="mt-14 grid gap-9 border-t border-line pt-10 sm:grid-cols-2 lg:grid-cols-3">{details}</div>
                )}

                {next && (
                    <Link
                        href={`/projects/${next.slug}`}
                        className="card group mt-20 flex items-center justify-between gap-6 p-6 transition-colors duration-300 hover:border-accent-text/50 sm:p-9"
                    >
                        <span className="min-w-0">
                            <span className="font-mono text-[11px] tracking-[0.18em] text-subtle uppercase">Próximo projeto</span>
                            <span className="mt-2 block truncate text-2xl font-semibold tracking-[-0.03em] text-fg sm:text-4xl">{next.title}</span>
                        </span>
                        <span className="flex size-12 shrink-0 items-center justify-center rounded-full border border-line-strong text-fg transition-all duration-300 group-hover:translate-x-1 group-hover:border-accent group-hover:bg-accent group-hover:text-accent-ink sm:size-14">
                            <LuArrowRight className="size-5" aria-hidden />
                        </span>
                    </Link>
                )}
            </div>
        </main>
    );
}
