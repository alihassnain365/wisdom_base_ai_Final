import "./MessageBubble.css";
import MarkdownNote from "../Common/MarkdownNote";

function getMemoryText(memory) {
    if (typeof memory === "string") {
        return memory;
    }

    if (memory && typeof memory === "object") {
        return memory.text || memory.content || memory.memory || JSON.stringify(memory, null, 2);
    }

    return "";
}

function MessageBubble({ sender, message, memories = [] }) {
    const isUser = sender === "user";
    const hasMemories = !isUser && memories.length > 0;

    return (
        <div className={`message-row ${isUser ? "user" : "ai"}`}>
            <div className={`message-bubble ${isUser ? "user-bubble" : "ai-bubble"}`}>
                <div className="message-text">
                    {isUser ? message : <MarkdownNote>{message}</MarkdownNote>}
                </div>

                {hasMemories && (
                    <details className="memory-details">
                        <summary>{memories.length} memory source{memories.length === 1 ? "" : "s"} used</summary>
                        <div className="memory-list">
                            {memories.slice(0, 4).map((memory, index) => (
                                <p key={`${getMemoryText(memory).slice(0, 20)}-${index}`}>
                                    {getMemoryText(memory)}
                                </p>
                            ))}
                        </div>
                    </details>
                )}
            </div>
        </div>
    );
}

export default MessageBubble;
