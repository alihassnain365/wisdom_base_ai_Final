from app.services.gemini_service import GeminiService
from app.services.cognee_service import CogneeService
import re


STOP_WORDS = {
    "about",
    "after",
    "and",
    "are",
    "for",
    "from",
    "into",
    "that",
    "the",
    "this",
    "with",
    "your",
}


def memory_text(memory) -> str:
    if isinstance(memory, str):
        return memory

    if isinstance(memory, dict):
        return (
            memory.get("text")
            or memory.get("content")
            or memory.get("memory")
            or ""
        )

    return ""


def memory_tokens(text: str) -> set[str]:
    return {
        token
        for token in re.findall(r"[a-zA-Z0-9]+", text.lower())
        if len(token) > 2 and token not in STOP_WORDS
    }


def is_negative_recall(text: str) -> bool:
    normalized = text.lower()

    return any(
        phrase in normalized
        for phrase in (
            "does not contain",
            "does not mention",
            "cannot be confirmed",
            "no information about",
            "not contain information",
        )
    )


class MainController:
    """
    Controls the application's workflow.
    """

    def __init__(self):
        self.gemini = GeminiService()
        self.cognee = CogneeService()

    async def chat(self, question: str):
        """
        Ask Gemini while providing relevant memories from Cognee.
        """

        # Search relevant memories
        recalled_memories = await self.cognee.recall(question)
        memories = self._relevant_memories(question, recalled_memories)

        # Build context safely
        context_parts = []

        for memory in memories:
            text = memory_text(memory)
            if text:
                context_parts.append(text)

        context = "\n".join(context_parts)

        # Ask Gemini
        answer = self.gemini.ask(
            question=question,
            context=context
        )

        return {
            "answer": answer,
            "memories_used": memories
        }

    async def save_insight(self, insight: str):
        """
        Save a highlighted insight into Cognee.
        """

        # Convert to structured memory
        structured_memory = self.gemini.prepare_memory(insight)

        # Store both the original and structured versions
        memory = f"""
Original Insight:
{insight}

Structured Memory:
{structured_memory}
"""

        await self.cognee.save_memory(memory)

        return {
            "message": "Insight saved successfully."
        }

    async def search(self, query: str):
        """
        Search memories.
        """

        results = await self.cognee.recall(query)

        return self._relevant_memories(query, results)

    async def generate_quiz(self, topic: str):
        """
        Generate quiz using stored memories.
        """

        recalled_memories = await self.cognee.recall(topic)
        memories = self._relevant_memories(topic, recalled_memories)

        context_parts = []

        for memory in memories:
            text = memory_text(memory)
            if text:
                context_parts.append(text)

        context = "\n".join(context_parts)

        quiz = self.gemini.generate_quiz(
            topic=topic,
            context=context
        )

        return {
            "quiz": quiz,
            "memories_used": memories
        }

    def _relevant_memories(self, query: str, memories):
        if not isinstance(memories, list) or not memories:
            return []

        normalized = []
        query_tokens = memory_tokens(query)

        for memory in memories[:8]:
            text = memory_text(memory).strip()

            if text and not is_negative_recall(text):
                overlap = len(query_tokens.intersection(memory_tokens(text)))

                normalized.append({
                    "overlap": overlap,
                    "raw": memory,
                    "text": text
                })

        if not normalized:
            return []

        relevant_indexes = self.gemini.filter_relevant_memories(
            query=query,
            memories=normalized
        )

        if not relevant_indexes:
            relevant_indexes = [
                index
                for index, memory in enumerate(normalized)
                if memory["overlap"] > 0
            ]

        return [normalized[index]["raw"] for index in relevant_indexes[:4]]
