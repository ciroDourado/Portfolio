'use client';

import { Toaster } from 'react-hot-toast';

export default function Toasts() {
    return (
        <Toaster
            position="bottom-right"
            toastOptions={{
                duration: 4500,
                style: {
                    background: 'var(--surface-2)',
                    color: 'var(--fg)',
                    border: '1px solid var(--line-strong)',
                    borderRadius: '0.875rem',
                    fontSize: '0.875rem',
                    boxShadow: '0 20px 40px -20px rgb(0 0 0 / 0.6)',
                },
                success: {
                    iconTheme: { primary: 'var(--accent)', secondary: 'var(--accent-ink)' },
                },
                error: {
                    iconTheme: { primary: 'var(--rose)', secondary: 'var(--surface-2)' },
                },
            }}
        />
    );
}
