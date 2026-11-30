import type { IconType } from 'react-icons';
import { FaGithub } from 'react-icons/fa';
import { LuArrowUpRight, LuBoxes, LuCloud, LuDatabase, LuLayers, LuServer, LuWorkflow } from 'react-icons/lu';
import {
    SiCaddy,
    SiDocker,
    SiGithubactions,
    SiGo,
    SiLaravel,
    SiNextdotjs,
    SiPostgresql,
    SiRedis,
    SiTailwindcss,
    SiTypescript,
} from 'react-icons/si';
import SystemDiagram from '@/components/architecture/SystemDiagram';
import Reveal from '@/components/ui/Reveal';
import SpotlightGroup from '@/components/ui/SpotlightGroup';
import { vars } from '@/lib/css';
import { site } from '@/lib/site';

export const metadata = {
    title: 'Arquitetura do Sistema | Ciro Oliveira',
    description: 'Deep dive na engenharia por trás deste portfólio: Go, Microservices e Cloud.',
    alternates: { canonical: '/architecture' },
};

interface Tech {
    name: string;
    desc: string;
    icon: IconType;
    color: string;
}

interface StackGroup {
    title: string;
    icon: IconType;
    items: Tech[];
}

const stack: StackGroup[] = [
    {
        title: 'Frontend',
        icon: LuLayers,
        items: [
            { name: 'Next.js 16', desc: 'App Router & SSR', icon: SiNextdotjs, color: 'var(--fg)' },
            { name: 'Tailwind CSS', desc: 'Styling & Typography', icon: SiTailwindcss, color: '#38bdf8' },
            { name: 'TypeScript', desc: 'Type Safety', icon: SiTypescript, color: '#4a8fe0' },
        ],
    },
    {
        title: 'Core Backend',
        icon: LuServer,
        items: [
            { name: 'Go (Golang)', desc: 'High Perf. API', icon: SiGo, color: '#00add8' },
            { name: 'Chi Router', desc: 'Lightweight HTTP', icon: SiGo, color: '#00add8' },
            { name: 'Asynq', desc: 'Redis Job Queue', icon: LuWorkflow, color: 'var(--accent-text)' },
        ],
    },
    {
        title: 'Data & CMS',
        icon: LuDatabase,
        items: [
            { name: 'Laravel', desc: 'Headless CMS', icon: SiLaravel, color: '#ff2d20' },
            { name: 'PostgreSQL', desc: 'Relational DB', icon: SiPostgresql, color: '#6d8ff7' },
            { name: 'Redis', desc: 'Cache & Queue Broker', icon: SiRedis, color: '#ff4438' },
        ],
    },
    {
        title: 'Infraestrutura',
        icon: LuBoxes,
        items: [
            { name: 'Docker', desc: 'Containerization', icon: SiDocker, color: '#2496ed' },
            { name: 'Magalu Cloud', desc: 'VM & Object Storage (S3)', icon: LuCloud, color: 'var(--cyan)' },
            { name: 'Caddy', desc: 'Reverse Proxy & SSL', icon: SiCaddy, color: '#22b638' },
            { name: 'GitHub Actions', desc: 'CI/CD Pipeline', icon: SiGithubactions, color: '#4a8fe0' },
        ],
    },
];

const endpoints: { method: 'GET' | 'POST'; path: string; note?: string }[] = [
    { method: 'GET', path: '/health' },
    { method: 'GET', path: '/v1/profile' },
    { method: 'GET', path: '/v1/projects' },
    { method: 'GET', path: '/v1/projects/{slug}' },
    { method: 'GET', path: '/v1/skills' },
    { method: 'GET', path: '/v1/experiences' },
    { method: 'GET', path: '/v1/soft-skills' },
    { method: 'GET', path: '/v1/education' },
    { method: 'GET', path: '/v1/languages' },
    { method: 'GET', path: '/v1/courses' },
    { method: 'POST', path: '/v1/contact', note: 'rate limit 3/h' },
];

export default function ArchitecturePage() {
    return (
        <main id="main" className="relative isolate overflow-x-clip">
            <div aria-hidden className="page-grid absolute inset-x-0 top-0 -z-10 h-[44rem]" />
            <div
                aria-hidden
                className="absolute top-[-14rem] left-1/2 -z-10 size-[40rem] -translate-x-1/2 rounded-full bg-accent opacity-[0.13] blur-[120px] light:opacity-40"
            />

            <section className="shell pt-36 pb-16 text-center sm:pt-44 sm:pb-20">
                <p className="hero-in eyebrow justify-center" style={vars({ '--i': 0 })}>
                    <span className="text-accent-text">$</span> cat ARCHITECTURE.md
                </p>
                <h1
                    className="hero-in mx-auto mt-6 max-w-4xl text-[clamp(2.5rem,6.6vw,5rem)] leading-[0.98] font-semibold tracking-[-0.045em] text-balance"
                    style={vars({ '--i': 1 })}
                >
                    Como este portfólio foi construído?
                </h1>
                <p
                    className="hero-in mx-auto mt-7 max-w-2xl text-lg leading-relaxed text-pretty text-muted sm:text-xl"
                    style={vars({ '--i': 2 })}
                >
                    Isto não é apenas um site estático. É um sistema distribuído focado em performance, desacoplamento e automação.
                </p>
            </section>

            <section className="shell pb-24 sm:pb-32">
                <Reveal>
                    <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                        <div>
                            <p className="eyebrow">
                                <span className="text-accent-text">01</span>
                                <span aria-hidden className="h-px w-8 bg-line-strong" />
                                visão geral
                            </p>
                            <h2 className="mt-5 text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">Visão Geral da Arquitetura</h2>
                        </div>
                        <p className="max-w-sm text-sm leading-relaxed text-muted md:text-right">
                            Escolha um fluxo e acompanhe o caminho da requisição pelos componentes.
                        </p>
                    </div>

                    <SystemDiagram />

                    <p className="mt-5 text-center text-sm text-subtle">
                        Diagrama de Containers (Nível 2 do Modelo C4) representando o fluxo de rede e componentes do sistema.{' '}
                        <a href="/architecture-diagram.png" target="_blank" rel="noopener noreferrer" className="link-underline text-muted">
                            Ver versão estática
                        </a>
                    </p>
                </Reveal>
            </section>

            <section className="shell pb-24 sm:pb-32">
                <div className="grid gap-5 lg:grid-cols-3">
                    <Reveal>
                        <article className="card h-full p-7 sm:p-8">
                            <p className="font-mono text-xs text-subtle">02</p>
                            <h3 className="mt-3 text-2xl font-semibold tracking-[-0.025em]">Backend Híbrido</h3>
                            <p className="mt-4 leading-relaxed text-muted">
                                Utilizei uma abordagem <strong className="font-semibold text-fg">Headless CMS</strong>. O{' '}
                                <span className="font-semibold text-rose">Laravel Filament</span> gerencia o conteúdo (BD) pela sua velocidade
                                de desenvolvimento, enquanto uma <span className="font-semibold text-cyan">API em Go</span> serve os dados
                                publicamente.
                            </p>
                            <p className="mt-4 leading-relaxed text-muted">
                                Isso garante que o painel administrativo tenha a robustez do PHP, mas o site final tenha a performance bruta e
                                o baixo consumo de memória do Go.
                            </p>
                        </article>
                    </Reveal>

                    <Reveal delay={90}>
                        <article className="card h-full p-7 sm:p-8">
                            <p className="font-mono text-xs text-subtle">03</p>
                            <h3 className="mt-3 text-2xl font-semibold tracking-[-0.025em]">Mensageria & Resiliência</h3>
                            <p className="mt-4 leading-relaxed text-muted">
                                Para o formulário de contato, implementei uma arquitetura assíncrona usando{' '}
                                <strong className="font-semibold text-fg">Redis</strong> e{' '}
                                <strong className="font-semibold text-fg">Go Workers</strong>.
                            </p>
                            <p className="mt-4 leading-relaxed text-muted">
                                A API apenas enfileira a solicitação. Um worker separado processa o envio para o Discord e Telegram. Isso
                                garante que, mesmo sob carga alta ou falha de rede externa, nenhuma mensagem de contato seja perdida.
                            </p>
                        </article>
                    </Reveal>

                    <Reveal delay={180}>
                        <div className="terminal h-full">
                            <div className="flex h-10 items-center gap-2 border-b border-line bg-surface px-4 light:bg-surface-2">
                                <span aria-hidden className="size-3 rounded-full bg-[#ff5f57]" />
                                <span aria-hidden className="size-3 rounded-full bg-[#febc2e]" />
                                <span aria-hidden className="size-3 rounded-full bg-[#28c840]" />
                                <p className="ml-3 truncate text-xs text-subtle">api go · rotas públicas</p>
                            </div>
                            <div className="p-5">
                                <ul className="space-y-1.5">
                                    {endpoints.map((endpoint) => (
                                        <li key={endpoint.path} className="flex items-baseline gap-3">
                                            <span className={`w-9 shrink-0 font-semibold ${endpoint.method === 'GET' ? 'text-cyan' : 'text-accent-text'}`}>
                                                {endpoint.method}
                                            </span>
                                            <span className="text-fg/90">{endpoint.path}</span>
                                            {endpoint.note && <span className="ml-auto text-[11px] whitespace-nowrap text-amber">{endpoint.note}</span>}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </Reveal>
                </div>
            </section>

            <section className="shell pb-24 sm:pb-32">
                <Reveal className="mb-10 text-center">
                    <p className="eyebrow justify-center">
                        <span className="text-accent-text">04</span>
                        <span aria-hidden className="h-px w-8 bg-line-strong" />
                        stack
                    </p>
                    <h2 className="mt-5 text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">Tech Stack</h2>
                </Reveal>

                <SpotlightGroup className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
                    {stack.map((group, index) => {
                        const GroupIcon = group.icon;

                        return (
                            <Reveal key={group.title} delay={index * 80}>
                                <div className="spot card h-full p-6">
                                    <div className="flex items-center gap-3">
                                        <span className="flex size-9 items-center justify-center rounded-lg border border-accent-text/25 bg-accent-text/10 text-accent-text">
                                            <GroupIcon className="size-4" aria-hidden />
                                        </span>
                                        <h3 className="text-lg font-semibold tracking-[-0.02em]">{group.title}</h3>
                                    </div>
                                    <ul className="mt-6 space-y-4">
                                        {group.items.map((tech) => {
                                            const TechIcon = tech.icon;

                                            return (
                                                <li key={tech.name} className="flex items-center gap-3">
                                                    <TechIcon className="size-5 shrink-0" style={{ color: tech.color }} aria-hidden />
                                                    <span className="min-w-0">
                                                        <span className="block text-sm font-medium text-fg">{tech.name}</span>
                                                        <span className="block font-mono text-[11px] text-subtle">{tech.desc}</span>
                                                    </span>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </div>
                            </Reveal>
                        );
                    })}
                </SpotlightGroup>
            </section>

            <section className="shell pb-28 text-center sm:pb-36">
                <Reveal>
                    <a href={site.repositoryUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary h-13 px-7 text-base">
                        <FaGithub className="size-5" aria-hidden />
                        Ver Código Fonte no GitHub
                        <LuArrowUpRight className="size-4" aria-hidden />
                    </a>
                </Reveal>
            </section>
        </main>
    );
}
