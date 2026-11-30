import Link from 'next/link';
import { LuArrowUpRight } from 'react-icons/lu';
import SocialIcon from '@/components/ui/SocialIcon';
import { Section, site, SocialLink } from '@/lib/site';

interface FooterProps {
    handle: string;
    name: string;
    socialLinks: SocialLink[];
    sections: Section[];
}

export default function Footer({ handle, name, socialLinks, sections }: FooterProps) {
    const year = new Date().getFullYear();

    return (
        <footer className="relative overflow-hidden border-t border-line">
            <div className="shell relative z-10 pt-16 pb-8">
                <div className="grid gap-12 md:grid-cols-[1.5fr_1fr_1fr]">
                    <div>
                        <Link href="/" className="font-mono text-sm font-semibold text-fg">
                            <span className="text-accent-text">~/</span>
                            {handle}
                        </Link>
                        <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
                            Curioso sobre a stack?{' '}
                            <Link href="/architecture" className="link-underline">
                                Veja como este site foi feito.
                            </Link>
                        </p>
                        <a
                            href={site.repositoryUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-5 inline-flex items-center gap-1.5 font-mono text-xs text-subtle transition-colors hover:text-accent-text"
                        >
                            código-fonte no GitHub
                            <LuArrowUpRight className="size-3.5" aria-hidden />
                        </a>
                    </div>

                    <nav aria-label="Rodapé">
                        <p className="font-mono text-[11px] tracking-[0.18em] text-subtle uppercase">Navegação</p>
                        <ul className="mt-4 space-y-2.5 text-sm">
                            {sections.map((section) => (
                                <li key={section.id}>
                                    <Link href={`/#${section.id}`} className="text-muted transition-colors hover:text-fg">
                                        {section.label}
                                    </Link>
                                </li>
                            ))}
                            <li>
                                <Link href="/architecture" className="text-muted transition-colors hover:text-fg">
                                    Arquitetura
                                </Link>
                            </li>
                        </ul>
                    </nav>

                    <div>
                        <p className="font-mono text-[11px] tracking-[0.18em] text-subtle uppercase">Contato</p>
                        <ul className="mt-4 space-y-2.5 text-sm">
                            {socialLinks.map((link) => (
                                <li key={link.kind}>
                                    <a
                                        href={link.href}
                                        target={link.kind === 'email' ? undefined : '_blank'}
                                        rel={link.kind === 'email' ? undefined : 'noopener noreferrer'}
                                        className="inline-flex items-center gap-2.5 text-muted transition-colors hover:text-fg"
                                    >
                                        <SocialIcon kind={link.kind} className="size-3.5" />
                                        {link.label}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                <div className="mt-14 flex flex-col gap-2 border-t border-line pt-6 text-xs text-subtle sm:flex-row sm:items-center sm:justify-between">
                    <p>
                        © {year} {name}. Todos os direitos reservados.
                    </p>
                    <p className="font-mono">Next.js · Go · Laravel Filament</p>
                </div>
            </div>

            <p
                aria-hidden
                className="pointer-events-none -mt-4 -mb-[0.2em] text-center font-sans text-[clamp(7rem,34vw,26rem)] leading-none font-semibold tracking-[-0.06em] text-transparent select-none [-webkit-text-stroke:1px_color-mix(in_oklab,var(--fg)_30%,transparent)] [mask-image:linear-gradient(to_bottom,#000_15%,transparent_88%)]"
            >
                {handle}
            </p>
        </footer>
    );
}
