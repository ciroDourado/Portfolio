import Reveal from '@/components/ui/Reveal';
import SectionHeading from '@/components/ui/SectionHeading';
import { formatDuration, formatPeriod, hasContent, shortHash } from '@/lib/format';
import { Experience } from '@/types';

interface ExperienceSectionProps {
    index: string;
    experiences: Experience[];
}

export default function ExperienceSection({ index, experiences }: ExperienceSectionProps) {
    if (experiences.length === 0) return null;

    return (
        <section id="journey" className="shell py-20 sm:py-28">
            <SectionHeading
                index={index}
                label="jornada"
                title="Minha jornada"
                count={experiences.length}
                description={
                    <span className="font-mono text-sm">
                        <span className="text-accent-text">$</span> git log --graph carreira
                    </span>
                }
            />

            <ol className="relative">
                <span aria-hidden className="absolute top-2 bottom-2 left-[7px] w-px bg-line-strong" />

                {experiences.map((experience, position) => {
                    const current = experience.is_current || !experience.end_date;
                    const period = formatPeriod(experience.start_date, experience.end_date, current);
                    const duration = formatDuration(experience.start_date, current ? null : experience.end_date);
                    const results = experience.results ?? [];

                    return (
                        <Reveal as="li" key={experience.id} className={`relative pl-10 sm:pl-14 ${position < experiences.length - 1 ? 'pb-14' : ''}`}>
                            {position === 0 && (
                                <span
                                    aria-hidden
                                    className="rail-draw absolute top-2 bottom-0 left-[7px] w-px bg-linear-to-b from-accent-text to-transparent"
                                />
                            )}
                            <span
                                aria-hidden
                                className={`absolute top-1.5 left-0 flex size-[15px] items-center justify-center rounded-full border-2 bg-bg ${
                                    current ? 'border-accent-text' : 'border-line-strong'
                                }`}
                            >
                                {current && (
                                    <>
                                        <span className="absolute size-full animate-ping rounded-full bg-accent-text opacity-40" />
                                        <span className="size-1.5 rounded-full bg-accent-text" />
                                    </>
                                )}
                            </span>

                            <p className="flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-xs text-subtle">
                                <span>
                                    <span className="text-amber">commit</span> {shortHash(experience.id)}
                                </span>
                                {current && (
                                    <span className="rounded border border-accent-text/35 bg-accent-text/10 px-1.5 py-0.5 text-[10px] text-accent-text">
                                        HEAD -&gt; atual
                                    </span>
                                )}
                                {period && <time className="text-muted">{period}</time>}
                                {duration && <span>· {duration}</span>}
                            </p>

                            <h3 className="mt-3 text-2xl leading-tight font-semibold tracking-[-0.025em] text-fg sm:text-[1.7rem]">
                                {experience.role}
                                <span className="font-normal text-muted">
                                    {' '}
                                    <span className="text-accent-text">@</span> {experience.company_name}
                                </span>
                            </h3>

                            {hasContent(experience.description) && (
                                <div
                                    className="prose prose-theme mt-5 max-w-3xl text-[0.95rem] leading-relaxed"
                                    dangerouslySetInnerHTML={{ __html: experience.description ?? '' }}
                                />
                            )}

                            {results.length > 0 && (
                                <div className="mt-6 max-w-3xl overflow-hidden rounded-xl border border-line bg-surface">
                                    <p className="flex items-center justify-between border-b border-line px-4 py-2.5 font-mono text-[11px] text-subtle">
                                        <span>Principais resultados</span>
                                        <span className="text-accent-text">+{results.length}</span>
                                    </p>
                                    <ul className="divide-y divide-line">
                                        {results.map((result, resultIndex) => (
                                            <li key={`result_${resultIndex}`} className="flex gap-3 bg-accent-text/[0.04] px-4 py-3 text-sm leading-relaxed text-fg/85">
                                                <span aria-hidden className="font-mono font-semibold text-accent-text select-none">
                                                    +
                                                </span>
                                                <span className="text-pretty">{result}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </Reveal>
                    );
                })}
            </ol>
        </section>
    );
}
