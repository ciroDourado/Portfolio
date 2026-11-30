import Link from 'next/link';
import { LuArrowLeft } from 'react-icons/lu';
import { vars } from '@/lib/css';

export const metadata = {
    title: 'Página não encontrada | Ciro Oliveira',
};

const command = 'cd /pagina-perdida';

export default function NotFound() {
    return (
        <main id="main" className="relative isolate flex min-h-svh items-center overflow-x-clip">
            <div aria-hidden className="page-grid absolute inset-0 -z-10" />
            <div
                aria-hidden
                className="absolute top-[-12rem] left-1/2 -z-10 size-[36rem] -translate-x-1/2 rounded-full bg-accent opacity-[0.12] blur-[120px] light:opacity-40"
            />

            <div className="shell py-32">
                <div className="terminal hero-in mx-auto max-w-xl" style={vars({ '--i': 0 })}>
                    <div className="flex h-10 items-center gap-2 border-b border-line bg-surface px-4 light:bg-surface-2">
                        <span aria-hidden className="size-3 rounded-full bg-[#ff5f57]" />
                        <span aria-hidden className="size-3 rounded-full bg-[#febc2e]" />
                        <span aria-hidden className="size-3 rounded-full bg-[#28c840]" />
                        <p className="ml-3 text-xs text-subtle">zsh</p>
                    </div>
                    <div className="space-y-2 p-5">
                        <p className="term-line" style={vars({ '--d': '0.6s' })}>
                            <span className="text-cyan">~</span> <span className="text-accent-text">$</span>{' '}
                            <span className="term-typing text-fg" style={vars({ '--d': '0.6s', '--n': command.length })}>
                                {command}
                            </span>
                        </p>
                        <p className="term-out text-rose" style={vars({ '--d': '1.9s' })}>
                            cd: no such file or directory: /pagina-perdida
                        </p>
                        <p className="term-out" style={vars({ '--d': '2.3s' })}>
                            <span className="text-subtle">exit status</span> <span className="font-semibold text-amber">404</span>
                        </p>
                        <p className="term-line" style={vars({ '--d': '2.8s' })}>
                            <span className="text-cyan">~</span> <span className="text-accent-text">$</span>
                            <span className="cursor-block" aria-hidden />
                        </p>
                    </div>
                </div>

                <div className="mt-12 text-center">
                    <h1 className="hero-in text-4xl font-semibold tracking-[-0.04em] text-balance sm:text-6xl" style={vars({ '--i': 1 })}>
                        Página não encontrada
                    </h1>
                    <p className="hero-in mx-auto mt-5 max-w-md text-lg text-pretty text-muted" style={vars({ '--i': 2 })}>
                        O endereço que você tentou acessar não existe ou foi movido.
                    </p>
                    <div className="hero-in mt-9 flex flex-wrap justify-center gap-3" style={vars({ '--i': 3 })}>
                        <Link href="/" className="btn btn-primary">
                            <LuArrowLeft className="size-4" aria-hidden />
                            Voltar para o início
                        </Link>
                        <Link href="/#projects" className="btn btn-secondary">
                            Ver projetos
                        </Link>
                    </div>
                </div>
            </div>
        </main>
    );
}
