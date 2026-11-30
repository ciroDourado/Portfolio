import ProjectCard, { ProjectCardVariant } from '@/components/home/ProjectCard';
import Reveal from '@/components/ui/Reveal';
import SectionHeading from '@/components/ui/SectionHeading';
import SpotlightGroup from '@/components/ui/SpotlightGroup';
import { Project } from '@/types';

interface ProjectsSectionProps {
    index: string;
    projects: Project[];
}

const SPAN: Record<ProjectCardVariant, string> = {
    wide: 'md:col-span-2 lg:col-span-6',
    half: 'lg:col-span-3',
    third: 'lg:col-span-2',
};

function getVariants(total: number): ProjectCardVariant[] {
    const head: ProjectCardVariant[] = total % 3 === 1 ? ['wide'] : total % 3 === 2 ? ['half', 'half'] : ['wide', 'half', 'half'];

    return Array.from({ length: total }, (_, index) => head[index] ?? 'third');
}

export default function ProjectsSection({ index, projects }: ProjectsSectionProps) {
    const variants = getVariants(projects.length);

    return (
        <section id="projects" className="shell py-20 sm:py-28">
            <SectionHeading
                index={index}
                label="projetos"
                title="Meus projetos"
                count={projects.length}
                description="Do problema ao deploy: uma seleção do que venho construindo."
            />

            {projects.length > 0 ? (
                <SpotlightGroup className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-6">
                    {projects.map((project, position) => (
                        <Reveal key={project.id} delay={(position % 3) * 90} className={SPAN[variants[position]]}>
                            <ProjectCard project={project} variant={variants[position]} priority={position === 0} />
                        </Reveal>
                    ))}
                </SpotlightGroup>
            ) : (
                <div className="card flex flex-col items-center justify-center px-6 py-16 text-center">
                    <p className="font-mono text-sm text-subtle">
                        <span className="text-accent-text">$</span> ls projetos/
                    </p>
                    <p className="mt-3 text-muted">Nenhum projeto encontrado.</p>
                </div>
            )}
        </section>
    );
}
