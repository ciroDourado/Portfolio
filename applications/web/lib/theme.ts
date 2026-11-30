export type Theme = 'dark' | 'light';
export type ThemePreference = Theme | 'system';

const STORAGE_KEY = 'theme';
const DEFAULT_PREFERENCE: ThemePreference = 'dark';
const LIGHT_QUERY = '(prefers-color-scheme: light)';
const CHANGE_EVENT = 'themechange';

function isPreference(value: unknown): value is ThemePreference {
    return value === 'dark' || value === 'light' || value === 'system';
}

export function getDefaultPreference(): ThemePreference {
    return DEFAULT_PREFERENCE;
}

export function getStoredPreference(): ThemePreference {
    try {
        const value = localStorage.getItem(STORAGE_KEY);

        return isPreference(value) ? value : DEFAULT_PREFERENCE;
    } catch {
        return DEFAULT_PREFERENCE;
    }
}

export function getActivePreference(): ThemePreference {
    const value = document.documentElement.dataset.themePref;

    return isPreference(value) ? value : DEFAULT_PREFERENCE;
}

export function resolveTheme(preference: ThemePreference): Theme {
    if (preference !== 'system') return preference;

    return window.matchMedia(LIGHT_QUERY).matches ? 'light' : 'dark';
}

export function applyPreference(preference: ThemePreference): void {
    const root = document.documentElement;
    const theme = resolveTheme(preference);

    if (root.dataset.theme !== theme) root.dataset.theme = theme;

    if (root.dataset.themePref !== preference) {
        root.dataset.themePref = preference;
        window.dispatchEvent(new Event(CHANGE_EVENT));
    }
}

export function storePreference(preference: ThemePreference): void {
    try {
        localStorage.setItem(STORAGE_KEY, preference);
    } catch {}
}

export function syncRootTheme(): void {
    applyPreference(getStoredPreference());
    document.documentElement.classList.add('js');
}

export function subscribePreference(callback: () => void): () => void {
    window.addEventListener(CHANGE_EVENT, callback);

    return () => window.removeEventListener(CHANGE_EVENT, callback);
}

export function watchTheme(): () => void {
    const media = window.matchMedia(LIGHT_QUERY);

    const onSystemChange = () => {
        if (getActivePreference() === 'system') applyPreference('system');
    };

    const onStorage = (event: StorageEvent) => {
        if (event.key === null || event.key === STORAGE_KEY) applyPreference(getStoredPreference());
    };

    media.addEventListener('change', onSystemChange);
    window.addEventListener('storage', onStorage);

    return () => {
        media.removeEventListener('change', onSystemChange);
        window.removeEventListener('storage', onStorage);
    };
}

export const themeScript = `(function(){var d=document.documentElement,p='${DEFAULT_PREFERENCE}';try{var s=localStorage.getItem('${STORAGE_KEY}');if(s==='dark'||s==='light'||s==='system')p=s;}catch(e){}d.dataset.themePref=p;d.dataset.theme=p==='system'?(window.matchMedia('${LIGHT_QUERY}').matches?'light':'dark'):p;d.classList.add('js');})();`;
