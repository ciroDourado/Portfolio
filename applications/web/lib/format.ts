const monthFormatter = new Intl.DateTimeFormat('pt-BR', { month: 'short', timeZone: 'UTC' });

function parseDate(value: string | null | undefined): Date | null {
    if (!value) return null;

    const date = new Date(value);

    return Number.isNaN(date.getTime()) ? null : date;
}

export function formatMonthYear(value: string | null | undefined): string | null {
    const date = parseDate(value);

    if (!date) return null;

    const month = monthFormatter.format(date).replace('.', '');

    return `${month} ${date.getUTCFullYear()}`;
}

export function formatYear(value: string | null | undefined): string | null {
    const date = parseDate(value);

    return date ? String(date.getUTCFullYear()) : null;
}

export function formatPeriod(start: string | null | undefined, end: string | null | undefined, ongoing = false): string | null {
    const from = formatMonthYear(start);
    const to = formatMonthYear(end);

    if (from && (ongoing || !to)) return `${from} — atualmente`;
    if (from && to) return from === to ? from : `${from} — ${to}`;

    return to;
}

export function formatYearRange(start: string | null | undefined, end: string | null | undefined): string | null {
    const from = formatYear(start);
    const to = formatYear(end);

    if (from && to) return from === to ? from : `${from} — ${to}`;
    if (from) return `${from} — atual`;

    return to;
}

export function formatDuration(start: string | null | undefined, end: string | null | undefined): string | null {
    const from = parseDate(start);
    const to = parseDate(end) ?? new Date();

    if (!from || to < from) return null;

    const months = (to.getUTCFullYear() - from.getUTCFullYear()) * 12 + (to.getUTCMonth() - from.getUTCMonth()) + 1;
    const total = Math.max(months, 1);
    const years = Math.floor(total / 12);
    const rest = total % 12;
    const parts: string[] = [];

    if (years > 0) parts.push(`${years} ${years === 1 ? 'ano' : 'anos'}`);
    if (rest > 0) parts.push(`${rest} ${rest === 1 ? 'mês' : 'meses'}`);

    return parts.join(' e ');
}

export function formatWorkload(minutes: number | null | undefined): string | null {
    if (!minutes || minutes < 0) return null;

    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    const parts: string[] = [];

    if (hours > 0) parts.push(`${hours} h`);
    if (rest > 0) parts.push(`${rest} min`);

    return parts.join(' ');
}

export function stripHtml(html: string | null | undefined): string {
    if (!html) return '';

    return html
        .replace(/<[^>]*>/g, ' ')
        .replace(/&nbsp;/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

export function hasContent(html: string | null | undefined): html is string {
    if (!html) return false;

    return stripHtml(html).length > 0 || /<(img|video|iframe|pre|table)\b/i.test(html);
}

export function shortHash(id: string): string {
    return hashString(id).toString(16).padStart(8, '0').slice(0, 7);
}

export function hashString(value: string): number {
    let hash = 2166136261;

    for (let i = 0; i < value.length; i++) {
        hash ^= value.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
    }

    return hash >>> 0;
}

export function initials(value: string, max = 2): string {
    const words = value.trim().split(/\s+/).filter(Boolean);

    if (words.length === 0) return '?';
    if (words.length === 1) return words[0].slice(0, max).toUpperCase();

    return words
        .slice(0, max)
        .map((word) => word[0])
        .join('')
        .toUpperCase();
}

export function pad(value: number, size = 2): string {
    return String(value).padStart(size, '0');
}
