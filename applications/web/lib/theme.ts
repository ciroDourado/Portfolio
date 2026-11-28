export type Theme = 'dark' | 'light';

const STORAGE_KEY = 'theme';

export function getStoredTheme(): Theme {
    try {
        return localStorage.getItem(STORAGE_KEY) === 'light' ? 'light' : 'dark';
    } catch {
        return 'dark';
    }
}

export function storeTheme(theme: Theme): void {
    try {
        localStorage.setItem(STORAGE_KEY, theme);
    } catch {}
}

export function syncRootTheme(): void {
    const root = document.documentElement;
    const theme = getStoredTheme();

    if (root.dataset.theme !== theme) root.dataset.theme = theme;

    root.classList.add('js');
}

export const themeScript = `(function(){var d=document.documentElement;try{d.dataset.theme=localStorage.getItem('${STORAGE_KEY}')==='light'?'light':'dark';}catch(e){d.dataset.theme='dark';}d.classList.add('js');})();`;
