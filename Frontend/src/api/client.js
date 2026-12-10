const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "https://localhost:7293";

export async function apiRequest(endpoint, options = {}) {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
            ...options.headers,
        },
    });

    if (response.status === 204) {
        return null;
    }

    const text = await response.text();

    if (!response.ok) {
        const error = new Error(text || `HTTP-fout: ${response.status}`);
        error.status = response.status;
        throw error;
    }

    if (!text) {
        return null;
    }

    try {
        return JSON.parse(text);
    } catch {
        return text;
    }
}
