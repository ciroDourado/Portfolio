const getBaseUrl = () => {
    if (typeof window === 'undefined') {
        return process.env.API_INTERNAL_URL;
    }
    return process.env.NEXT_PUBLIC_API_URL;
};

export class ApiError extends Error {
    readonly status: number;

    constructor(status: number, statusText: string) {
        super(`Erro na API: ${status} ${statusText}`);
        this.name = 'ApiError';
        this.status = status;
    }
}

export async function fetchAPI<T>(endpoint: string): Promise<T> {
    const baseUrl = getBaseUrl();
    const url = `${baseUrl}${endpoint}`;

    const res = await fetch(url, {
        next: {revalidate: 60},
        signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
        throw new ApiError(res.status, res.statusText);
    }

    return res.json();
}
