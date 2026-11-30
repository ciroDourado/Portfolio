import { LuArrowUpRight } from 'react-icons/lu';
import ContactForm from '@/components/home/ContactForm';
import Reveal from '@/components/ui/Reveal';
import SocialIcon from '@/components/ui/SocialIcon';
import { SocialLink } from '@/lib/site';

interface ContactSectionProps {
    index: string;
    email: string;
    socialLinks: SocialLink[];
}

export default function ContactSection({ index, email, socialLinks }: ContactSectionProps) {
    const links = socialLinks.filter((link) => link.kind !== 'email');

    return (
        <section id="contact" className="relative isolate overflow-hidden border-t border-line">
            <div aria-hidden className="page-grid absolute inset-0 -z-10" />
            <div
                aria-hidden
                className="absolute top-0 left-1/2 -z-10 h-72 w-[46rem] max-w-full -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent opacity-[0.14] blur-[110px] light:opacity-40"
            />

            <div className="shell grid items-start gap-14 py-24 sm:py-32 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
                <Reveal>
                    <p className="eyebrow">
                        <span className="text-accent-text">{index}</span>
                        <span aria-hidden className="h-px w-8 bg-line-strong" />
                        contato
                    </p>
                    <h2 className="mt-5 text-4xl leading-[1.02] font-semibold tracking-[-0.04em] text-balance sm:text-6xl">
                        Interessado no meu trabalho?
                    </h2>
                    <p className="mt-6 max-w-md text-lg leading-relaxed text-pretty text-muted">
                        Estou sempre aberto a novas oportunidades e desafios. Se você tem uma ideia de projeto ou quer discutir sobre
                        tecnologia, minha caixa de entrada está aberta.
                    </p>

                    <a
                        href={`mailto:${email}`}
                        className="group mt-10 flex max-w-md items-center gap-4 rounded-2xl border border-line bg-surface p-4 transition-colors duration-200 hover:border-accent-text/50"
                    >
                        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-accent-text/10 text-accent-text">
                            <SocialIcon kind="email" className="size-5" />
                        </span>
                        <span className="min-w-0 flex-1">
                            <span className="block font-mono text-[11px] tracking-[0.14em] text-subtle uppercase">Email</span>
                            <span className="block truncate font-medium text-fg">{email}</span>
                        </span>
                        <LuArrowUpRight
                            className="size-5 shrink-0 text-subtle transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent-text"
                            aria-hidden
                        />
                    </a>

                    {links.length > 0 && (
                        <ul className="mt-4 flex max-w-md flex-wrap gap-3">
                            {links.map((link) => (
                                <li key={link.kind} className="flex-1">
                                    <a
                                        href={link.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex h-12 items-center justify-center gap-2.5 rounded-xl border border-line bg-surface px-4 text-sm whitespace-nowrap text-muted transition-colors duration-200 hover:border-line-strong hover:text-fg"
                                    >
                                        <SocialIcon kind={link.kind} className="size-4" />
                                        {link.label}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    )}
                </Reveal>

                <Reveal delay={120}>
                    <ContactForm email={email} />
                </Reveal>
            </div>
        </section>
    );
}
