import Reveal from '@/components/ui/Reveal';

interface SectionHeadingProps {
    index: string;
    label: string;
    title: React.ReactNode;
    description?: React.ReactNode;
    count?: number;
}

export default function SectionHeading({ index, label, title, description, count }: SectionHeadingProps) {
    return (
        <Reveal className="mb-12 flex flex-col gap-5 md:mb-16 md:flex-row md:items-end md:justify-between md:gap-10">
            <div>
                <p className="eyebrow">
                    <span className="text-accent-text">{index}</span>
                    <span aria-hidden className="h-px w-8 bg-line-strong" />
                    {label}
                </p>
                <h2 className="mt-5 text-4xl leading-[1.05] font-semibold tracking-[-0.035em] text-balance sm:text-5xl">
                    {title}
                    {typeof count === 'number' && count > 0 && (
                        <sup className="ml-2 align-super font-mono text-sm font-normal tracking-normal text-subtle">
                            {String(count).padStart(2, '0')}
                        </sup>
                    )}
                </h2>
            </div>
            {description && <p className="max-w-md text-base leading-relaxed text-pretty text-muted md:text-right">{description}</p>}
        </Reveal>
    );
}
