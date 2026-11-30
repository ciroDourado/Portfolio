import * as Icons from 'react-icons/fa';
import Reveal from '@/components/ui/Reveal';
import SectionHeading from '@/components/ui/SectionHeading';
import SpotlightGroup from '@/components/ui/SpotlightGroup';
import { pad } from '@/lib/format';
import { SoftSkill } from '@/types';

interface BeyondCodeProps {
    index: string;
    skills: SoftSkill[];
}

export default function BeyondCodeSection({ index, skills }: BeyondCodeProps) {
    if (skills.length === 0) return null;

    return (
        <section id="beyond" className="shell py-20 sm:py-28">
            <SectionHeading
                index={index}
                label="além do código"
                title="Muito além do terminal"
                description="Acredito que o que fazemos longe do teclado molda a forma como resolvemos problemas na frente dele."
            />

            <SpotlightGroup className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {skills.map((skill: SoftSkill, position) => {
                    const iconName = skill.icon as keyof typeof Icons;
                    const IconComponent = Icons[iconName] || Icons.FaQuestion;

                    return (
                        <Reveal key={skill.id} delay={(position % 3) * 90}>
                            <article className="spot card group h-full p-7 sm:p-8">
                                <div className="flex items-start justify-between">
                                    <div className="flex size-14 items-center justify-center rounded-2xl border border-accent-text/25 bg-accent-text/10 text-2xl text-accent-text transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110">
                                        <IconComponent aria-hidden />
                                    </div>
                                    <span className="font-mono text-xs text-subtle">{pad(position + 1)}</span>
                                </div>
                                <h3 className="mt-7 text-xl font-semibold tracking-[-0.02em] text-fg">{skill.title}</h3>
                                <p className="mt-3 leading-relaxed text-pretty text-muted">{skill.description}</p>
                            </article>
                        </Reveal>
                    );
                })}
            </SpotlightGroup>
        </section>
    );
}
