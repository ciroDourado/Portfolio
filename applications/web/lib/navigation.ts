const entryRoute =
    typeof window !== 'undefined' && window.location.hash !== ''
        ? window.location.pathname + window.location.search
        : null;

export function needsDocumentNavigation(href: string): boolean {
    if (entryRoute === null) return false;

    const url = new URL(href, window.location.href);

    return url.origin === window.location.origin && url.pathname + url.search === entryRoute;
}
