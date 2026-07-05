function readableMemory(memory) {
    if (typeof memory === "string") {
        return memory;
    }

    if (memory && typeof memory === "object") {
        return memory.text || memory.content || memory.memory || JSON.stringify(memory, null, 2);
    }

    return "No memory text available.";
}

export default function MemoryCard({ memory, index }) {
    return (
        <article className="memory-card">
            <div className="memory-card-top">
                <span>Memory {index + 1}</span>
            </div>
            <p>{readableMemory(memory)}</p>
        </article>
    );
}
