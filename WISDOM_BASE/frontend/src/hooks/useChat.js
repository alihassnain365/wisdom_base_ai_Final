import { useCallback, useMemo, useState } from "react";
import { chat } from "../services/api";

const welcomeMessage = {
    id: "welcome",
    role: "assistant",
    text: "## Ready for focused study\n\nAsk about a concept, paste rough notes, or request a quiz. I will turn it into structured notes with examples, revision points, and diagrams when they help.",
    memories: [],
};

function makeMessage(role, text, extra = {}) {
    return {
        id: `${role}-${Date.now()}-${Math.random().toString(16).slice(2)}`,
        role,
        text,
        ...extra,
    };
}

export default function useChat() {
    const [messages, setMessages] = useState([welcomeMessage]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    const sendMessage = useCallback(async (question) => {
        const trimmed = question.trim();

        if (!trimmed || isLoading) {
            return;
        }

        setError("");
        setMessages((current) => [...current, makeMessage("user", trimmed)]);
        setIsLoading(true);

        try {
            const response = await chat(trimmed);
            const answer = response?.data?.answer || "I could not find an answer in the response.";
            const memories = Array.isArray(response?.data?.memories_used)
                ? response.data.memories_used
                : [];

            setMessages((current) => [
                ...current,
                makeMessage("assistant", answer, { memories }),
            ]);
        } catch (err) {
            const message = err instanceof Error ? err.message : "Server error.";
            setError(message);
            setMessages((current) => [
                ...current,
                makeMessage("assistant", "I could not reach the Wisdom Base API. Check that the backend is running on port 8000."),
            ]);
        } finally {
            setIsLoading(false);
        }
    }, [isLoading]);

    const clearChat = useCallback(() => {
        setMessages([welcomeMessage]);
        setError("");
    }, []);

    return useMemo(() => ({
        messages,
        isLoading,
        error,
        sendMessage,
        clearChat,
    }), [messages, isLoading, error, sendMessage, clearChat]);
}
