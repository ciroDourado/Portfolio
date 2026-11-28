import { vars } from '@/lib/css';
import { SkillCategory } from '@/types';

interface SkillMarqueeProps {
    categories: SkillCategory[];
}

const MIN_ITEMS = 14;

export default function SkillMarquee({ categories }: SkillMarqueeProps) {
    const skills = categories.flatMap((category) => category.skills ?? []);

    if (skills.length === 0) return null;

    const repeats = Math.ceil(MIN_ITEMS / skills.length);
    const items = Array.from({ length: repeats }, () => skills).flat();
    const duration = Math.max(items.length * 2.6, 30);

    return (
        <div className="marquee border-y border-line py-7 sm:py-9" style={vars({ '--marquee-duration': `${duration}s` })}>
            <p className="sr-only">Tecnologias: {skills.map((skill) => skill.name).join(', ')}</p>
            <div className="marquee-track" aria-hidden>
                {[0, 1].map((copy) => (
                    <ul key={copy} className="marquee-group">
                        {items.map((skill, index) => (
                            <li
                                key={`${copy}-${index}`}
                                className="flex items-center text-4xl leading-none font-semibold tracking-[-0.04em] whitespace-nowrap sm:text-6xl"
                            >
                                <span className={skill.is_highlight ? 'text-fg' : 'text-outline'}>{skill.name}</span>
                                <span className="mx-6 inline-block size-2 rotate-45 bg-accent-text sm:mx-9 sm:size-2.5" />
                            </li>
                        ))}
                    </ul>
                ))}
            </div>
        </div>
    );
}
