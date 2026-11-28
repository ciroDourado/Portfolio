'use client';

import { useEffect, useRef, useState } from 'react';

interface SmartImageProps {
    src: string;
    alt: string;
    className?: string;
    loading?: 'lazy' | 'eager';
    fallback?: React.ReactNode;
}

export default function SmartImage({ src, alt, className, loading = 'lazy', fallback = null }: SmartImageProps) {
    const ref = useRef<HTMLImageElement>(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        const image = ref.current;
        let alive = true;

        if (image?.complete) {
            image.decode().catch(() => {
                if (alive) setFailed(true);
            });
        }

        return () => {
            alive = false;
        };
    }, []);

    if (failed) return <>{fallback}</>;

    return (
        <img
            ref={ref}
            src={src}
            alt={alt}
            loading={loading}
            decoding="async"
            className={className}
            onError={() => setFailed(true)}
        />
    );
}
