import { LuArrowUpRight } from 'react-icons/lu';
import Reveal from '@/components/ui/Reveal';
import SectionHeading from '@/components/ui/SectionHeading';
import SpotlightGroup from '@/components/ui/SpotlightGroup';
import { formatMonthYear, formatPeriod, formatWorkload, formatYear, hasContent, pad } from '@/lib/format';
import { Course, Education, Language } from '@/types';

interface EducationSectionProps {
    index: string;
    education: Education[];
    languages: Language[];
    courses: Course[];
}

interface LevelInfo {
    code: string;
    label: string;
    steps: number;
}

const LEVEL_STEPS = 6;

const LEVELS: Record<string, LevelInfo> = {
    a1: { code: 'A1', label: 'Iniciante', steps: 1 },
    a2: { code: 'A2', label: 'Básico', steps: 2 },
    b1: { code: 'B1', label: 'Intermediário', steps: 3 },
    b2: { code: 'B2', label: 'Intermediário avançado', steps: 4 },
    c1: { code: 'C1', label: 'Avançado', steps: 5 },
    c2: { code: 'C2', label: 'Proficiente', steps: 6 },
    native: { code: 'Nativo', label: 'Língua materna', steps: 6 },
};

function educationPeriod(item: Education): string | null {
    if (item.is_current && item.end_date) {
        const from = formatMonthYear(item.start_date);
        const year = formatYear(item.end_date);

        return [from, year ? `previsão ${year}` : null].filter(Boolean).join(' — ') || null;
    }

    return formatPeriod(item.start_date, item.end_date, item.is_current);
}

function httpUrl(value: string | null | undefined): string | null {
    return value && /^https?:\/\//i.test(value) ? value : null;
}

function courseLinks(course: Course): { label: string; href: string }[] {
    const links: { label: string; href: string }[] = [];
    const credential = httpUrl(course.credential_url);
    const certificate = httpUrl(course.certificate_url);

    if (credential) links.push({ label: 'Verificar credencial', href: credential });
    if (certificate) links.push({ label: 'Ver certificado', href: certificate });

    return links;
}

function PanelHeader({ title, path, count }: { title: string; path: string; count: number }) {
    return (
        <>
            <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-lg font-semibold tracking-[-0.02em] text-fg">{title}</h3>
                <span className="font-mono text-xs text-subtle">{pad(count)}</span>
            </div>
            <p className="mt-1 font-mono text-xs text-subtle">
                <span className="text-accent-text">./</span>
                {path}
            </p>
        </>
    );
}

export default function EducationSection({ index, education, languages, courses }: EducationSectionProps) {
    const hasEducation = education.length > 0;
    const hasLanguages = languages.length > 0;
    const hasCourses = courses.length > 0;

    if (!hasEducation && !hasLanguages && !hasCourses) return null;

    return (
        <section id="education" className="shell py-20 sm:py-28">
            <SectionHeading
                index={index}
                label="formação"
                title="Minha formação"
                description={
                    <span className="font-mono text-sm">
                        <span className="text-accent-text">$</span> cat formacao.yml
                    </span>
                }
            />

            <SpotlightGroup className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                {hasEducation && (
                    <Reveal className={hasLanguages ? 'lg:col-span-7' : 'lg:col-span-12'}>
                        <div className="spot card h-full p-6 sm:p-7">
                            <PanelHeader title="Formação acadêmica" path="graduacao" count={education.length} />

                            <ol className="mt-7">
                                {education.map((item, position) => {
                                    const period = educationPeriod(item);
                                    const last = position === education.length - 1;

                                    return (
                                        <li key={item.id} className={`relative pl-7 ${last ? '' : 'pb-7'}`}>
                                            {!last && (
                                                <span aria-hidden className="absolute top-[11px] -bottom-[11px] left-[3.5px] w-px bg-line-strong" />
                                            )}
                                            <span
                                                aria-hidden
                                                className={`absolute top-[7px] left-0 size-2 rounded-full ring-4 ring-surface ${
                                                    item.is_current ? 'bg-accent-text' : 'bg-subtle'
                                                }`}
                                            />
                                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                                                <h4 className="text-base font-semibold tracking-[-0.01em] text-fg">{item.course}</h4>
                                                {item.is_current && <span className="chip chip-accent">em andamento</span>}
                                            </div>
                                            <p className="mt-1 text-sm text-muted">{item.institution}</p>
                                            {period && (
                                                <p className="mt-1.5 font-mono text-xs text-subtle">
                                                    <time>{period}</time>
                                                </p>
                                            )}
                                            {item.description && (
                                                <p className="mt-2.5 text-sm leading-relaxed text-pretty text-muted">{item.description}</p>
                                            )}
                                        </li>
                                    );
                                })}
                            </ol>
                        </div>
                    </Reveal>
                )}

                {hasLanguages && (
                    <Reveal delay={hasEducation ? 90 : 0} className={hasEducation ? 'lg:col-span-5' : 'lg:col-span-12'}>
                        <div className="spot card h-full p-6 sm:p-7">
                            <PanelHeader title="Idiomas" path="idiomas" count={languages.length} />

                            <ul className={`mt-7 ${hasEducation ? 'space-y-6' : 'grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3'}`}>
                                {languages.map((language) => {
                                    const level = LEVELS[language.level];
                                    const details = [level?.label, language.description].filter(Boolean).join(' · ');

                                    return (
                                        <li key={language.id}>
                                            <div className="flex items-baseline justify-between gap-3">
                                                <h4 className="text-base font-semibold tracking-[-0.01em] text-fg">{language.name}</h4>
                                                <span className="font-mono text-xs text-accent-text">
                                                    {level?.code ?? language.level.toUpperCase()}
                                                </span>
                                            </div>
                                            {level && (
                                                <div aria-hidden className="mt-2.5 flex gap-1">
                                                    {Array.from({ length: LEVEL_STEPS }, (_, step) => (
                                                        <span
                                                            key={step}
                                                            className={`h-1.5 flex-1 rounded-full ${
                                                                step < level.steps ? 'bg-accent-text' : 'bg-fg/10'
                                                            }`}
                                                        />
                                                    ))}
                                                </div>
                                            )}
                                            {details && <p className="mt-2.5 text-sm leading-relaxed text-muted">{details}</p>}
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    </Reveal>
                )}

                {hasCourses && (
                    <Reveal delay={hasEducation || hasLanguages ? 180 : 0} className="lg:col-span-12">
                        <div className="spot card p-6 sm:p-7">
                            <PanelHeader title="Cursos e certificados" path="cursos" count={courses.length} />

                            <ul className="mt-7 divide-y divide-line">
                                {courses.map((course) => {
                                    const completed = formatMonthYear(course.completed_at);
                                    const links = courseLinks(course);
                                    const meta = [
                                        formatWorkload(course.workload_minutes),
                                        completed ? `concluído em ${completed}` : null,
                                    ]
                                        .filter(Boolean)
                                        .join(' · ');

                                    return (
                                        <li
                                            key={course.id}
                                            className="flex flex-col gap-4 py-5 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between sm:gap-8"
                                        >
                                            <div className="min-w-0">
                                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                                                    <h4 className="text-base font-semibold tracking-[-0.01em] text-fg">{course.title}</h4>
                                                    {!completed && <span className="chip chip-accent">em andamento</span>}
                                                </div>
                                                <p className="mt-1 text-sm text-muted">{course.issuer}</p>
                                                {meta && <p className="mt-1.5 font-mono text-xs text-subtle">{meta}</p>}
                                                {hasContent(course.description) && (
                                                    <div
                                                        className="prose prose-theme mt-2.5 max-w-3xl text-sm leading-relaxed text-pretty"
                                                        dangerouslySetInnerHTML={{ __html: course.description ?? '' }}
                                                    />
                                                )}
                                                {course.credential_id && (
                                                    <p className="mt-2.5 font-mono text-[11px] break-all text-subtle">
                                                        credencial <span className="text-muted">{course.credential_id}</span>
                                                    </p>
                                                )}
                                            </div>

                                            {links.length > 0 && (
                                                <ul className="flex shrink-0 flex-wrap gap-2">
                                                    {links.map((link) => (
                                                        <li key={link.label}>
                                                            <a
                                                                href={link.href}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-fg/[0.02] px-3 text-xs whitespace-nowrap text-muted transition-colors duration-200 hover:border-accent-text/50 hover:text-fg"
                                                            >
                                                                {link.label}
                                                                <LuArrowUpRight className="size-3.5" aria-hidden />
                                                            </a>
                                                        </li>
                                                    ))}
                                                </ul>
                                            )}
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    </Reveal>
                )}
            </SpotlightGroup>
        </section>
    );
}
