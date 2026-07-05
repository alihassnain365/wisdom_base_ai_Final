import ChatInput from "./ChatInput";
import LoadingBubble from "./LoadingBubble";
import MessageBubble from "./MessageBubble";

export default function ChatWindow({
    error,
    isLoading,
    messages,
    onClear,
    onSaveMessage,
    onSend,
}) {
    return (
        <section className="chat-panel" aria-label="Wisdomy chat">
            <header className="panel-header chat-header">
                <div>
                    <p className="eyebrow">Memory-aware study assistant</p>
                    <h1>Wisdom Base</h1>
                </div>
                <button className="icon-button" onClick={onClear} title="Clear chat" type="button">
                    Clear
                </button>
            </header>

            <div className="chat-scroll">
                {messages.map((message) => (
                    <div className="message-block" key={message.id}>
                        <MessageBubble
                            memories={message.memories}
                            message={message.text}
                            sender={message.role}
                        />
                        {message.role === "assistant" && message.id !== "welcome" && (
                            <button
                                className="save-message"
                                onClick={() => onSaveMessage(message.text)}
                                type="button"
                            >
                                Save as insight
                            </button>
                        )}
                    </div>
                ))}
                {isLoading && <LoadingBubble />}
            </div>

            {error && <p className="inline-error">{error}</p>}
            <ChatInput disabled={isLoading} onSend={onSend} />
        </section>
    );
}
