import { FaGithub, FaLinkedinIn } from 'react-icons/fa';
import { LuFileText, LuMail } from 'react-icons/lu';
import { SocialLink } from '@/lib/site';

interface SocialIconProps {
    kind: SocialLink['kind'];
    className?: string;
}

export default function SocialIcon({ kind, className }: SocialIconProps) {
    if (kind === 'github') return <FaGithub className={className} aria-hidden />;
    if (kind === 'linkedin') return <FaLinkedinIn className={className} aria-hidden />;
    if (kind === 'cv') return <LuFileText className={className} aria-hidden />;

    return <LuMail className={className} aria-hidden />;
}
