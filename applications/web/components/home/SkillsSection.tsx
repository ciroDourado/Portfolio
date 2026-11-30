import Reveal from '@/components/ui/Reveal';
import SectionHeading from '@/components/ui/SectionHeading';
import SmartImage from '@/components/ui/SmartImage';
import SpotlightGroup from '@/components/ui/SpotlightGroup';
import { pad } from '@/lib/format';
import { Skill, SkillCategory } from '@/types';

interface SkillsSectionProps {
    index: string;
    categories: SkillCategory[];
}

function getSpan(index: number, total: number): { className: string; wide: boolean } {
    const classes: string[] = [];
    const first = index === 0;
    const last = index === total - 1;
    let wide = false;

    if (total % 2 === 1 && last) classes.push('md:col-span-2');

    if (total % 3 === 1 && (first || (last && total > 1))) {
        classes.push(total === 1 ? 'lg:col-span-3' : 'lg:col-span-2');
        wide = true;
    } else if (total % 3 === 2 && first) {
        classes.push('lg:col-span-2');
        wide = true;
    } else {
        classes.push('lg:col-span-1');
    }

    return { className: classes.join(' '), wide };
}

function SkillIcon({ skill, large }: { skill: Skill; large: boolean }) {
    const size = large ? 'lg:size-6' : '';
    const monogram = (
        <span
            aria-hidden
            className={`flex size-5 items-center justify-center rounded bg-fg/10 font-mono text-[10px] font-semibold text-muted ${size}`}
        >
            {skill.name.charAt(0).toUpperCase()}
        </span>
    );

    if (!skill.icon_url) return monogram;

    return <SmartImage src={skill.icon_url} alt="" className={`size-5 object-contain ${size}`} fallback={monogram} />;
}

export default function SkillsSection({ index, categories }: SkillsSectionProps) {
    if (categories.length === 0) return null;

    const total = categories.reduce((sum, category) => sum + (category.skills?.length ?? 0), 0);

    return (
        <section id="stack" className="shell py-20 sm:py-28">
            <SectionHeading
                index={index}
                label="stack"
                title="Minha tech stack"
                count={total}
                description="As ferramentas que uso para tirar sistemas do papel e mantê-los de pé."
            />

            <SpotlightGroup className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {categories.map((category, position) => {
                    const skills = category.skills ?? [];
                    const span = getSpan(position, categories.length);

                    return (
                        <Reveal key={category.slug} delay={(position % 3) * 90} className={span.className}>
                            <div className="spot card h-full p-6 sm:p-7">
                                <div className="flex items-baseline justify-between gap-4">
                                    <h3 className="text-lg font-semibold tracking-[-0.02em] text-fg">{category.name}</h3>
                                    <span className="font-mono text-xs text-subtle">{pad(skills.length)}</span>
                                </div>
                                <p className="mt-1 font-mono text-xs text-subtle">
                                    <span className="text-accent-text">./</span>
                                    {category.slug}
                                </p>

                                <ul className="mt-6 flex flex-wrap gap-2">
                                    {skills.map((skill) => (
                                        <li
                                            key={skill.id}
                                            className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors duration-200 ${
                                                span.wide ? 'lg:gap-2.5 lg:rounded-xl lg:px-4 lg:py-3 lg:text-base' : ''
                                            } ${
                                                skill.is_highlight
                                                    ? 'border-accent-text/35 bg-accent-text/[0.08] font-medium text-fg'
                                                    : 'border-line bg-fg/[0.02] text-muted hover:border-line-strong hover:text-fg'
                                            }`}
                                        >
                                            <SkillIcon skill={skill} large={span.wide} />
                                            {skill.name}
                                            {skill.is_highlight && <span aria-hidden className="size-1.5 rounded-full bg-accent-text" />}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </Reveal>
                    );
                })}
            </SpotlightGroup>
        </section>
    );
}
