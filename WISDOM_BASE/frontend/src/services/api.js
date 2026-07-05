const BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

async function request(path, payload) {
    let response;

    try {
        response = await fetch(`${BASE_URL}${path}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
        });
    } catch {
        throw new Error(`Could not connect to Wisdom Base API at ${BASE_URL}. Check backend and CORS.`);
    }

    let body = null;

    try {
        body = await response.json();
    } catch {
        body = null;
    }

    if (!response.ok || body?.success === false) {
        throw new Error(body?.message || "Wisdom Base API request failed.");
    }

    return body;
}

export async function chat(question) {
    return request("/chat", { question });
}

export async function saveInsight(insight) {
    return request("/save-insight", { insight });
}

export async function search(query) {
    return request("/search", { query });
}

export async function generateQuiz(topic) {
    return request("/quiz", { topic });
}

export async function checkApi() {
    const response = await fetch(`${BASE_URL}/chat`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            question: "Reply with: connected",
        }),
    });

    return response.ok;
}
