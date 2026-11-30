'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { IconType } from 'react-icons';
import { LuGlobe, LuHardDrive, LuPause, LuPenLine, LuPlay, LuSend, LuUser, LuUserCog } from 'react-icons/lu';
import { SiCaddy, SiDiscord, SiGo, SiLaravel, SiNextdotjs, SiPostgresql, SiRedis, SiTelegram } from 'react-icons/si';

type NodeId =
    | 'visitor'
    | 'admin'
    | 'storage'
    | 'caddy'
    | 'web'
    | 'api'
    | 'cms'
    | 'redis'
    | 'postgres'
    | 'worker'
    | 'discord'
    | 'telegram';

type EdgeId =
    | 'visitor-caddy'
    | 'admin-caddy'
    | 'visitor-storage'
    | 'caddy-web'
    | 'caddy-api'
    | 'caddy-cms'
    | 'web-api'
    | 'api-redis'
    | 'api-postgres'
    | 'cms-postgres'
    | 'cms-storage'
    | 'redis-worker'
    | 'worker-postgres'
    | 'worker-discord'
    | 'worker-telegram';

type ElementState = 'active' | 'path' | 'idle' | 'rest';

interface NodeDef {
    label: string;
    shortLabel: string;
    sub: string;
    icon: IconType;
    color: string;
}

interface Layout {
    width: number;
    height: number;
    nodeWidth: number;
    nodeHeight: number;
    compact: boolean;
    positions: Record<NodeId, [number, number]>;
    paths: Record<EdgeId, string>;
}

interface Step {
    title: string;
    text: string;
    edges: EdgeId[];
}

interface Scenario {
    id: string;
    label: string;
    icon: IconType;
    steps: Step[];
}

const nodes: Record<NodeId, NodeDef> = {
    visitor: { label: 'Visitante', shortLabel: 'Visitante', sub: 'navegador', icon: LuUser, color: 'var(--fg)' },
    admin: { label: 'Administrador', shortLabel: 'Admin', sub: 'navegador', icon: LuUserCog, color: 'var(--fg)' },
    storage: { label: 'Object Storage', shortLabel: 'Storage', sub: 'magalu cloud · s3', icon: LuHardDrive, color: 'var(--amber)' },
    caddy: { label: 'Caddy', shortLabel: 'Caddy', sub: 'proxy · ssl', icon: SiCaddy, color: '#22b638' },
    web: { label: 'Next.js', shortLabel: 'Next.js', sub: 'front-end · ssr', icon: SiNextdotjs, color: 'var(--fg)' },
    api: { label: 'API Go', shortLabel: 'API Go', sub: 'chi · gorm · rest', icon: SiGo, color: '#00add8' },
    cms: { label: 'Laravel Filament', shortLabel: 'CMS', sub: 'cms · admin', icon: SiLaravel, color: '#ff2d20' },
    redis: { label: 'Redis', shortLabel: 'Redis', sub: 'fila · rate limit', icon: SiRedis, color: '#ff4438' },
    postgres: { label: 'PostgreSQL', shortLabel: 'Postgres', sub: 'banco relacional', icon: SiPostgresql, color: '#6d8ff7' },
    worker: { label: 'Worker Go', shortLabel: 'Worker', sub: 'asynq · fan-out', icon: SiGo, color: '#00add8' },
    discord: { label: 'Discord', shortLabel: 'Discord', sub: 'webhook', icon: SiDiscord, color: '#7984f5' },
    telegram: { label: 'Telegram', shortLabel: 'Telegram', sub: 'bot api', icon: SiTelegram, color: '#26a5e4' },
};

const edgeEnds: Record<EdgeId, [NodeId, NodeId]> = {
    'visitor-caddy': ['visitor', 'caddy'],
    'admin-caddy': ['admin', 'caddy'],
    'visitor-storage': ['visitor', 'storage'],
    'caddy-web': ['caddy', 'web'],
    'caddy-api': ['caddy', 'api'],
    'caddy-cms': ['caddy', 'cms'],
    'web-api': ['web', 'api'],
    'api-redis': ['api', 'redis'],
    'api-postgres': ['api', 'postgres'],
    'cms-postgres': ['cms', 'postgres'],
    'cms-storage': ['cms', 'storage'],
    'redis-worker': ['redis', 'worker'],
    'worker-postgres': ['worker', 'postgres'],
    'worker-discord': ['worker', 'discord'],
    'worker-telegram': ['worker', 'telegram'],
};

const edgeIds = Object.keys(edgeEnds) as EdgeId[];
const nodeIds = Object.keys(nodes) as NodeId[];

const desktop: Layout = {
    width: 960,
    height: 640,
    nodeWidth: 170,
    nodeHeight: 60,
    compact: false,
    positions: {
        admin: [300, 50],
        visitor: [590, 50],
        storage: [860, 50],
        caddy: [445, 170],
        web: [200, 295],
        api: [445, 295],
        cms: [690, 295],
        redis: [320, 425],
        postgres: [570, 425],
        worker: [320, 550],
        discord: [100, 505],
        telegram: [100, 595],
    },
    paths: {
        'admin-caddy': 'M300 80 C300 115 425 105 425 140',
        'visitor-caddy': 'M590 80 C590 115 465 105 465 140',
        'visitor-storage': 'M675 50 H775',
        'caddy-web': 'M425 200 C425 250 200 215 200 265',
        'caddy-api': 'M445 200 V265',
        'caddy-cms': 'M465 200 C465 250 690 215 690 265',
        'web-api': 'M285 295 H360',
        'api-redis': 'M425 325 C425 370 320 350 320 395',
        'api-postgres': 'M465 325 C465 370 550 350 550 395',
        'cms-postgres': 'M690 325 C690 370 590 350 590 395',
        'cms-storage': 'M775 295 C860 295 860 180 860 80',
        'redis-worker': 'M320 455 V520',
        'worker-postgres': 'M405 550 C500 550 570 520 570 455',
        'worker-discord': 'M235 540 C210 540 210 505 185 505',
        'worker-telegram': 'M235 560 C210 560 210 595 185 595',
    },
};

const mobile: Layout = {
    width: 360,
    height: 640,
    nodeWidth: 104,
    nodeHeight: 52,
    compact: true,
    positions: {
        admin: [58, 36],
        visitor: [180, 36],
        storage: [302, 36],
        caddy: [119, 146],
        web: [58, 256],
        api: [180, 256],
        cms: [302, 256],
        redis: [58, 376],
        postgres: [180, 376],
        worker: [58, 486],
        discord: [58, 596],
        telegram: [180, 596],
    },
    paths: {
        'admin-caddy': 'M58 62 C58 92 104 90 104 120',
        'visitor-caddy': 'M180 62 C180 92 134 90 134 120',
        'visitor-storage': 'M232 36 H250',
        'caddy-web': 'M104 172 C104 202 58 200 58 230',
        'caddy-api': 'M134 172 C134 202 180 200 180 230',
        'caddy-cms': 'M171 146 C302 146 302 180 302 230',
        'web-api': 'M110 256 H128',
        'api-redis': 'M165 282 C165 320 58 312 58 350',
        'api-postgres': 'M180 282 V350',
        'cms-postgres': 'M302 282 C302 330 200 310 200 350',
        'cms-storage': 'M330 230 V62',
        'redis-worker': 'M58 402 V460',
        'worker-postgres': 'M110 486 C180 486 180 440 180 402',
        'worker-discord': 'M58 512 V570',
        'worker-telegram': 'M110 500 C180 500 180 540 180 570',
    },
};

const scenarios: Scenario[] = [
    {
        id: 'read',
        label: 'Visita ao site',
        icon: LuGlobe,
        steps: [
            {
                title: 'Entrada pelo proxy',
                text: 'O visitante acessa o domínio; o Caddy cuida do SSL e encaminha a requisição para o Next.js.',
                edges: ['visitor-caddy', 'caddy-web'],
            },
            {
                title: 'Renderização no servidor',
                text: 'O Next.js monta a página no servidor e busca os dados na API Go pela rede interna.',
                edges: ['web-api'],
            },
            {
                title: 'Leitura do banco',
                text: 'A API consulta o PostgreSQL via GORM e devolve tudo em JSON.',
                edges: ['api-postgres'],
            },
            {
                title: 'Mídia direto do storage',
                text: 'Imagens e currículo são baixados pelo navegador direto do Object Storage.',
                edges: ['visitor-storage'],
            },
        ],
    },
    {
        id: 'publish',
        label: 'Publicação de conteúdo',
        icon: LuPenLine,
        steps: [
            {
                title: 'Painel administrativo',
                text: 'O administrador entra no painel Filament, exposto pelo mesmo proxy reverso.',
                edges: ['admin-caddy', 'caddy-cms'],
            },
            {
                title: 'Escrita no banco',
                text: 'O Laravel grava projetos, experiências e skills no PostgreSQL — e é o dono das migrations.',
                edges: ['cms-postgres'],
            },
            {
                title: 'Upload de mídia',
                text: 'Capas, avatar e currículo vão para o Object Storage, compatível com S3.',
                edges: ['cms-storage'],
            },
            {
                title: 'No ar sem deploy',
                text: 'A API Go lê o mesmo banco: o conteúdo novo aparece no site sem publicar uma nova versão.',
                edges: ['web-api', 'api-postgres'],
            },
        ],
    },
    {
        id: 'contact',
        label: 'Mensagem de contato',
        icon: LuSend,
        steps: [
            {
                title: 'POST /v1/contact',
                text: 'O formulário chama a API, que valida o payload e aplica rate limit de 3 requisições por hora, com contadores no Redis.',
                edges: ['visitor-caddy', 'caddy-api'],
            },
            {
                title: 'Enfileira e responde',
                text: 'A API apenas coloca a tarefa na fila do Redis (Asynq) e devolve 202 Accepted na hora.',
                edges: ['api-redis'],
            },
            {
                title: 'Worker em ação',
                text: 'O worker consome a tarefa, registra a mensagem no PostgreSQL e faz fan-out em duas tarefas filhas.',
                edges: ['redis-worker', 'worker-postgres'],
            },
            {
                title: 'Notificações',
                text: 'Discord e Telegram são avisados em paralelo; se um canal falhar, só aquela tarefa é reprocessada.',
                edges: ['worker-discord', 'worker-telegram'],
            },
        ],
    },
];

const STEP_DURATION = 3200;

const subscribeMotion = (callback: () => void) => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    query.addEventListener('change', callback);

    return () => query.removeEventListener('change', callback);
};
const getReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const getServerReducedMotion = () => false;

function Diagram({
    layout,
    edgeStates,
    nodeStates,
    animate,
    className,
}: {
    layout: Layout;
    edgeStates: Record<EdgeId, ElementState>;
    nodeStates: Record<NodeId, ElementState>;
    animate: boolean;
    className: string;
}) {
    const { width, height, nodeWidth, nodeHeight, compact } = layout;
    const markerId = compact ? 'arrow-m' : 'arrow-d';

    return (
        <svg viewBox={`0 0 ${width} ${height}`} className={className} role="img" aria-labelledby={`${markerId}-title`}>
            <title id={`${markerId}-title`}>
                Diagrama da arquitetura: visitante e administrador passam pelo Caddy até Next.js, API Go e Laravel Filament, que usam
                PostgreSQL, Redis, Object Storage e um worker que notifica Discord e Telegram.
            </title>
            <defs>
                {(['active', 'path', 'idle', 'rest'] as ElementState[]).map((state) => (
                    <marker
                        key={state}
                        id={`${markerId}-${state}`}
                        viewBox="0 0 10 10"
                        refX="8"
                        refY="5"
                        markerWidth="7"
                        markerHeight="7"
                        orient="auto-start-reverse"
                    >
                        <path
                            d="M1 1 L9 5 L1 9 Z"
                            style={{
                                fill:
                                    state === 'active'
                                        ? 'var(--accent-text)'
                                        : state === 'path'
                                          ? 'color-mix(in oklab, var(--accent-text) 55%, transparent)'
                                          : 'var(--line-strong)',
                            }}
                        />
                    </marker>
                ))}
            </defs>

            <g>
                {edgeIds.map((id) => (
                    <path
                        key={id}
                        d={layout.paths[id]}
                        className="diagram-edge"
                        data-state={edgeStates[id]}
                        markerEnd={`url(#${markerId}-${edgeStates[id]})`}
                    />
                ))}
            </g>

            {animate && (
                <g>
                    {edgeIds
                        .filter((id) => edgeStates[id] === 'active')
                        .map((id) => (
                            <circle key={id} r={compact ? 3 : 3.5} style={{ fill: 'var(--accent)' }}>
                                <animateMotion dur="1.5s" repeatCount="indefinite" path={layout.paths[id]} />
                            </circle>
                        ))}
                </g>
            )}

            <g>
                {nodeIds.map((id) => {
                    const node = nodes[id];
                    const [cx, cy] = layout.positions[id];
                    const x = cx - nodeWidth / 2;
                    const y = cy - nodeHeight / 2;
                    const Icon = node.icon;

                    return (
                        <g key={id} className="diagram-node" data-state={nodeStates[id]}>
                            <rect x={x} y={y} width={nodeWidth} height={nodeHeight} rx={compact ? 11 : 14} />
                            {compact ? (
                                <>
                                    <Icon x={x + 10} y={y + 10} size={15} style={{ color: node.color }} />
                                    <text x={x + 31} y={y + 22} className="fill-fg font-sans text-[12px] font-semibold">
                                        {node.shortLabel}
                                    </text>
                                    <text x={x + 10} y={y + 41} className="fill-subtle font-mono text-[8.5px]">
                                        {node.sub}
                                    </text>
                                </>
                            ) : (
                                <>
                                    <Icon x={x + 16} y={y + 20} size={20} style={{ color: node.color }} />
                                    <text x={x + 48} y={y + 27} className="fill-fg font-sans text-[14px] font-semibold">
                                        {node.label}
                                    </text>
                                    <text x={x + 48} y={y + 44} className="fill-subtle font-mono text-[10px]">
                                        {node.sub}
                                    </text>
                                </>
                            )}
                        </g>
                    );
                })}
            </g>
        </svg>
    );
}

export default function SystemDiagram() {
    const reducedMotion = useSyncExternalStore(subscribeMotion, getReducedMotion, getServerReducedMotion);
    const [scenarioIndex, setScenarioIndex] = useState(0);
    const [stepIndex, setStepIndex] = useState(0);
    const [playing, setPlaying] = useState(true);
    const stepsRef = useRef<HTMLOListElement>(null);

    const scenario = scenarios[scenarioIndex];
    const autoplay = playing && !reducedMotion;

    useEffect(() => {
        if (!autoplay) return;

        const timer = window.setInterval(() => {
            setStepIndex((current) => (current + 1) % scenario.steps.length);
        }, STEP_DURATION);

        return () => window.clearInterval(timer);
    }, [autoplay, scenario]);

    useEffect(() => {
        const list = stepsRef.current;
        const item = list?.children[stepIndex];

        if (!list || !(item instanceof HTMLElement)) return;

        list.scrollTo({
            left: item.offsetLeft - (list.clientWidth - item.offsetWidth) / 2,
            behavior: reducedMotion ? 'auto' : 'smooth',
        });
    }, [stepIndex, scenarioIndex, reducedMotion]);

    const showAll = reducedMotion;
    const activeEdges = new Set<EdgeId>(showAll ? scenario.steps.flatMap((step) => step.edges) : scenario.steps[stepIndex].edges);
    const pathEdges = new Set<EdgeId>(scenario.steps.flatMap((step) => step.edges));

    const edgeStates = Object.fromEntries(
        edgeIds.map((id) => [id, activeEdges.has(id) ? 'active' : pathEdges.has(id) ? 'path' : 'idle']),
    ) as Record<EdgeId, ElementState>;

    const touched = (edges: Set<EdgeId>) => new Set<NodeId>([...edges].flatMap((id) => edgeEnds[id]));
    const activeNodes = touched(activeEdges);
    const pathNodes = touched(pathEdges);

    const nodeStates = Object.fromEntries(
        nodeIds.map((id) => [id, activeNodes.has(id) ? 'active' : pathNodes.has(id) ? 'path' : 'idle']),
    ) as Record<NodeId, ElementState>;

    const selectScenario = (index: number) => {
        setScenarioIndex(index);
        setStepIndex(0);
        setPlaying(true);
    };

    const selectStep = (index: number) => {
        setStepIndex(index);
        setPlaying(false);
    };

    return (
        <div>
            <div className="flex items-center justify-between gap-3">
                <div
                    role="group"
                    aria-label="Fluxos do sistema"
                    className="-m-1 flex min-w-0 flex-1 gap-2 overflow-x-auto p-1 pr-8 [mask-image:linear-gradient(to_right,#000_calc(100%-2rem),transparent)] [scrollbar-width:none] md:overflow-visible md:pr-1 md:[mask-image:none] [&::-webkit-scrollbar]:hidden"
                >
                    {scenarios.map((item, index) => {
                        const Icon = item.icon;
                        const selected = index === scenarioIndex;

                        return (
                            <button
                                key={item.id}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => selectScenario(index)}
                                className={`flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-xl border px-3.5 text-sm whitespace-nowrap transition-colors duration-200 ${
                                    selected
                                        ? 'border-accent-text/50 bg-accent-text/10 text-accent-text'
                                        : 'border-line bg-surface text-muted hover:border-line-strong hover:text-fg'
                                }`}
                            >
                                <Icon className="size-4" aria-hidden />
                                {item.label}
                            </button>
                        );
                    })}
                </div>

                {!reducedMotion && (
                    <button
                        type="button"
                        onClick={() => setPlaying((value) => !value)}
                        aria-label={playing ? 'Pausar animação' : 'Reproduzir animação'}
                        className="flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-xl border border-line bg-surface px-3 font-mono text-xs text-muted transition-colors duration-200 hover:border-line-strong hover:text-fg sm:px-3.5"
                    >
                        {playing ? <LuPause className="size-3.5" aria-hidden /> : <LuPlay className="size-3.5" aria-hidden />}
                        <span className="hidden sm:inline">{playing ? 'pausar' : 'reproduzir'}</span>
                    </button>
                )}
            </div>

            <div className="card relative mt-5 overflow-hidden p-3 sm:p-6">
                <div aria-hidden className="page-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,#000_30%,transparent_85%)]" />
                <Diagram
                    layout={desktop}
                    edgeStates={edgeStates}
                    nodeStates={nodeStates}
                    animate={!reducedMotion}
                    className="relative hidden h-auto w-full md:block"
                />
                <Diagram
                    layout={mobile}
                    edgeStates={edgeStates}
                    nodeStates={nodeStates}
                    animate={!reducedMotion}
                    className="relative mx-auto h-auto w-full max-w-md md:hidden"
                />
            </div>

            <div className="mt-5">
                <ol
                    ref={stepsRef}
                    className="relative -m-1 flex snap-x snap-mandatory gap-3 overflow-x-auto p-1 [scrollbar-width:none] md:grid md:grid-cols-2 md:overflow-visible lg:grid-cols-4 [&::-webkit-scrollbar]:hidden"
                >
                    {scenario.steps.map((step, index) => {
                        const current = showAll || index === stepIndex;

                        return (
                            <li key={step.title} className="w-[86%] shrink-0 snap-center md:w-auto">
                                <button
                                    type="button"
                                    onClick={() => selectStep(index)}
                                    aria-current={current && !showAll ? 'step' : undefined}
                                    className={`relative flex h-full w-full cursor-pointer flex-col items-start overflow-hidden rounded-2xl border p-5 text-left transition-colors duration-300 ${
                                        current ? 'border-accent-text/45 bg-accent-text/[0.07]' : 'border-line bg-surface hover:border-line-strong'
                                    }`}
                                >
                                    <span className={`font-mono text-xs ${current ? 'text-accent-text' : 'text-subtle'}`}>
                                        {String(index + 1).padStart(2, '0')}
                                    </span>
                                    <span className="mt-2 block font-semibold tracking-[-0.01em] text-fg">{step.title}</span>
                                    <span className="mt-2 block text-sm leading-relaxed text-muted">{step.text}</span>
                                    {current && autoplay && (
                                        <span
                                            key={`${scenario.id}-${index}`}
                                            aria-hidden
                                            className="absolute inset-x-0 bottom-0 h-0.5 origin-left animate-[grow-x_linear_both] bg-accent-text"
                                            style={{ animationDuration: `${STEP_DURATION}ms` }}
                                        />
                                    )}
                                </button>
                            </li>
                        );
                    })}
                </ol>
            </div>
        </div>
    );
}
