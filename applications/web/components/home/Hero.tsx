import { LuArrowDown, LuDownload, LuMapPin } from 'react-icons/lu';
import HeroBackdrop from '@/components/home/HeroBackdrop';
import HeroTerminal from '@/components/home/HeroTerminal';
import SmartImage from '@/components/ui/SmartImage';
import SocialIcon from '@/components/ui/SocialIcon';
import { vars } from '@/lib/css';
import type { ProfileIssue } from '@/lib/data';
import { hasContent, initials } from '@/lib/format';
import { site, SocialLink } from '@/lib/site';
import { Profile, Project, SkillCategory } from '@/types';

interface HeroProps {
    handle: string;
    profile: Profile | null;
    profileIssue: ProfileIssue | null;
    projects: Project[];
    categories: SkillCategory[];
    socialLinks: SocialLink[];
}

export default function Hero({ handle, profile, profileIssue, projects, categories, socialLinks }: HeroProps) {
    const name = profile?.name?.trim() || site.name;
    const [firstName, ...otherNames] = name.split(/\s+/);
    const iconLinks = socialLinks.filter((link) => link.kind !== 'cv');

    return (
        <section className="relative isolate">
            <HeroBackdrop />

            <div className="shell grid min-h-svh items-center gap-14 pt-32 pb-24 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-12 lg:pt-28">
                <div>
                    <div className="hero-in flex items-center gap-5" style={vars({ '--i': 0 })}>
                        {profile?.avatar_url && (
                            <div className="avatar-ring size-20 shrink-0 rounded-[1.35rem] sm:size-24">
                                <SmartImage
                                    src={profile.avatar_url}
                                    alt={`Foto de ${name}`}
                                    loading="eager"
                                    className="size-full rounded-[inherit] bg-surface-2 object-cover"
                                    fallback={
                                        <span className="flex size-full items-center justify-center rounded-[inherit] bg-surface-2 font-mono text-xl font-semibold text-muted">
                                            {initials(name)}
                                        </span>
                                    }
                                />
                            </div>
                        )}
                        <p className="flex items-center gap-2.5 font-mono text-sm text-muted">
                            <span className="relative flex size-2">
                                <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent-text opacity-60" />
                                <span className="relative inline-flex size-2 rounded-full bg-accent-text" />
                            </span>
                            Olá, eu sou
                        </p>
                    </div>

                    <h1
                        className="hero-in mt-7 text-[clamp(2.75rem,7.4vw,5.6rem)] leading-[0.96] font-semibold tracking-[-0.045em] text-balance"
                        style={vars({ '--i': 1 })}
                    >
                        {firstName}
                        {otherNames.length > 0 && <span className="text-fg/45"> {otherNames.join(' ')}</span>}
                    </h1>

                    {profile?.headline && (
                        <p
                            className="hero-in mt-6 font-mono text-base text-accent-text sm:text-lg"
                            style={vars({ '--i': 2 })}
                        >
                            <span className="text-subtle">&gt;</span> {profile.headline}
                            <span className="cursor-block" aria-hidden />
                        </p>
                    )}

                    {hasContent(profile?.bio) && (
                        <div
                            className="hero-in prose prose-theme mt-6 max-w-xl text-[1.0625rem] leading-relaxed"
                            style={vars({ '--i': 3 })}
                            dangerouslySetInnerHTML={{ __html: profile?.bio ?? '' }}
                        />
                    )}

                    <div className="hero-in mt-9 flex flex-wrap items-center gap-3" style={vars({ '--i': 4 })}>
                        <a href="#projects" className="btn btn-primary">
                            Ver projetos
                            <LuArrowDown className="size-4" aria-hidden />
                        </a>
                        {profile?.cv_url && (
                            <a href={profile.cv_url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
                                <LuDownload className="size-4" aria-hidden />
                                Baixar currículo
                            </a>
                        )}
                        <a href="#contact" className="btn btn-ghost">
                            Entrar em contato
                        </a>
                    </div>

                    <ul className="hero-in mt-8 flex flex-wrap items-center gap-2" style={vars({ '--i': 5 })}>
                        {iconLinks.map((link) => (
                            <li key={link.kind}>
                                <a
                                    href={link.href}
                                    target={link.kind === 'email' ? undefined : '_blank'}
                                    rel={link.kind === 'email' ? undefined : 'noopener noreferrer'}
                                    className="icon-btn"
                                    aria-label={link.label}
                                    title={link.label}
                                >
                                    <SocialIcon kind={link.kind} className="size-4" />
                                </a>
                            </li>
                        ))}
                        {profile?.location && (
                            <li className="ml-2 flex items-center gap-1.5 font-mono text-xs text-subtle">
                                <LuMapPin className="size-3.5" aria-hidden />
                                {profile.location}
                            </li>
                        )}
                    </ul>
                </div>

                <div className="hero-in relative" style={vars({ '--i': 3 })}>
                    <HeroTerminal
                        handle={handle}
                        profile={profile}
                        profileIssue={profileIssue}
                        projects={projects}
                        categories={categories}
                    />
                </div>
            </div>

            <a
                href="#projects"
                className="absolute bottom-7 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 font-mono text-[10px] tracking-[0.3em] text-subtle uppercase transition-colors hover:text-fg lg:flex"
            >
                scroll
                <span aria-hidden className="h-8 w-px bg-linear-to-b from-subtle to-transparent" />
            </a>
        </section>
    );
}
