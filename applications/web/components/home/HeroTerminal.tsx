import { Fragment } from 'react';
import { vars } from '@/lib/css';
import type { ProfileIssue } from '@/lib/data';
import { Profile, Project, SkillCategory } from '@/types';

interface HeroTerminalProps {
    handle: string;
    profile: Profile | null;
    profileIssue: ProfileIssue | null;
    projects: Project[];
    categories: SkillCategory[];
}

interface Block {
    command: string;
    output: React.ReactNode;
}

const TYPE_SPEED = 0.055;
const seconds = (value: number) => `${value.toFixed(2)}s`;
const MAX_PROJECTS = 6;
const MAX_CATEGORIES = 5;
const MAX_SKILLS = 4;

export default function HeroTerminal({ handle, profile, profileIssue, projects, categories }: HeroTerminalProps) {
    const blocks: Block[] = [];

    if (profile) {
        blocks.push({
            command: 'whoami',
            output: (
                <>
                    <p className="font-semibold text-fg">{profile.name}</p>
                    <p className="text-muted">{profile.headline}</p>
                </>
            ),
        });
    } else if (profileIssue?.kind === 'missing') {
        blocks.push({
            command: 'curl -s api/v1/profile',
            output: <p className="text-amber">perfil ainda não cadastrado</p>,
        });
    } else if (profileIssue?.kind === 'error') {
        blocks.push({
            command: 'curl -s api/v1/profile',
            output: <p className="text-rose">{`curl: (22) a API respondeu com erro HTTP ${profileIssue.status}`}</p>,
        });
    } else {
        blocks.push({
            command: 'curl -s api/v1/profile',
            output: <p className="text-rose">curl: (7) não foi possível conectar à API</p>,
        });
    }

    if (projects.length > 0) {
        blocks.push({
            command: 'ls projetos/',
            output: (
                <p className="flex flex-wrap gap-x-4">
                    {projects.slice(0, MAX_PROJECTS).map((project) => (
                        <span key={project.id} className="text-cyan">
                            {project.slug}
                            <span className="text-subtle">/</span>
                        </span>
                    ))}
                    {projects.length > MAX_PROJECTS && <span className="text-subtle">+{projects.length - MAX_PROJECTS}</span>}
                </p>
            ),
        });
    }

    if (categories.length > 0) {
        blocks.push({
            command: 'cat stack.yml',
            output: (
                <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3">
                    {categories.slice(0, MAX_CATEGORIES).map((category) => {
                        const skills = category.skills ?? [];
                        const shown = skills.slice(0, MAX_SKILLS);

                        return (
                            <Fragment key={category.slug}>
                                <dt className="text-violet">{category.slug}:</dt>
                                <dd className="text-subtle">
                                    [
                                    {shown.map((skill, index) => (
                                        <Fragment key={skill.id}>
                                            <span className="text-amber">{skill.name}</span>
                                            {index < shown.length - 1 && ', '}
                                        </Fragment>
                                    ))}
                                    {skills.length > shown.length && ', …'}]
                                </dd>
                            </Fragment>
                        );
                    })}
                </dl>
            ),
        });
    }

    const timeline = blocks.reduce<{ block: Block; start: number; out: number }[]>((items, block) => {
        const previous = items[items.length - 1];
        const start = previous ? previous.out + 0.75 : 0.9;
        const out = start + block.command.length * TYPE_SPEED + 0.3;

        return [...items, { block, start, out }];
    }, []);

    const last = timeline[timeline.length - 1];
    const end = last ? last.out + 0.7 : 0.9;

    return (
        <div className="terminal">
            <div className="flex h-10 items-center gap-2 border-b border-line bg-surface px-4 light:bg-surface-2">
                <span aria-hidden className="size-3 rounded-full bg-[#ff5f57]" />
                <span aria-hidden className="size-3 rounded-full bg-[#febc2e]" />
                <span aria-hidden className="size-3 rounded-full bg-[#28c840]" />
                <p className="ml-3 truncate text-xs text-subtle">{handle}@portfolio: ~</p>
                <p className="ml-auto text-[11px] text-subtle">zsh</p>
            </div>

            <div className="space-y-3 p-4 sm:p-5">
                {timeline.map(({ block, start, out }) => (
                    <div key={block.command}>
                        <p className="term-line" style={vars({ '--d': seconds(start) })}>
                            <span className="text-cyan">~</span> <span className="text-accent-text">$</span>{' '}
                            <span className="term-typing text-fg" style={vars({ '--d': seconds(start), '--n': block.command.length })}>
                                {block.command}
                            </span>
                        </p>
                        <div className="term-out" style={vars({ '--d': seconds(out) })}>
                            {block.output}
                        </div>
                    </div>
                ))}
                <p className="term-line" style={vars({ '--d': seconds(end) })}>
                    <span className="text-cyan">~</span> <span className="text-accent-text">$</span>
                    <span className="cursor-block" aria-hidden />
                </p>
            </div>
        </div>
    );
}
