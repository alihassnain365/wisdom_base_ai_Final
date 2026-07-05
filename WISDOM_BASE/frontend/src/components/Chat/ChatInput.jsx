import { useState } from "react";
import Button from "../Common/Button";

export default function ChatInput({ disabled, onSend }) {
    const [value, setValue] = useState("");

    function handleSubmit(event) {
        event.preventDefault();

        if (!value.trim()) {
            return;
        }

        onSend(value);
        setValue("");
    }

    return (
        <form className="chat-input" onSubmit={handleSubmit}>
            <textarea
                aria-label="Ask Wisdom Base"
                disabled={disabled}
                onChange={(event) => setValue(event.target.value)}
                onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey) {
                        event.preventDefault();
                        handleSubmit(event);
                    }
                }}
                placeholder="Ask about a topic, notes, assignment, or saved concept..."
                rows="3"
                value={value}
            />
            <Button disabled={disabled || !value.trim()} type="submit">
                Send
            </Button>
        </form>
    );
}
