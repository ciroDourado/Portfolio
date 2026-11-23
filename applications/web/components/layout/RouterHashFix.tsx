'use client';

import { useEffect } from 'react';
import { needsDocumentNavigation } from '@/lib/navigation';

export default function RouterHashFix() {
    useEffect(() => {
        const onClick = (event: MouseEvent) => {
            if (event.defaultPrevented || event.button !== 0) return;
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            if (!(event.target instanceof Element)) return;

            const anchor = event.target.closest('a');

            if (!(anchor instanceof HTMLAnchorElement)) return;
            if ((anchor.target && anchor.target !== '_self') || anchor.hasAttribute('download')) return;
            if (anchor.getAttribute('href')?.startsWith('#')) return;
            if (!needsDocumentNavigation(anchor.href)) return;

            event.preventDefault();
            event.stopPropagation();
            window.location.assign(anchor.href);
        };

        document.addEventListener('click', onClick, true);

        return () => document.removeEventListener('click', onClick, true);
    }, []);

    return null;
}
