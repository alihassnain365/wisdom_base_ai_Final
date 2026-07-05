import json
import re

from google import genai
from google.genai import types
import time
from config import GEMINI_API_KEY, GEMINI_MODEL


class GeminiService:
    """
    Handles all interactions with the Gemini API.
    """

    def __init__(self):
        self.client = genai.Client(
            api_key=GEMINI_API_KEY,
            http_options=types.HttpOptions(timeout=60000),
        )
        self.model = GEMINI_MODEL

    import time

    def _generate(self, prompt: str) -> str:
        """
        Internal helper to send prompts to Gemini with retry.
        """

        for attempt in range(3):
            try:
                response = self.client.models.generate_content(
                    model=self.model,
                    contents=prompt
                )

                return response.text.strip()

            except Exception as e:
                if attempt == 2:
                    return f"Gemini Error: {e}"

                time.sleep(2)
    # ----------------------------------------------------
    # CHAT
    # ----------------------------------------------------

    def ask(self, question: str, context: str = "") -> str:
        memory_section_rule = """
- Because relevant saved memories were found, include a section named "### From Your Saved Notes".
- In that section, explain only the saved notes that matter for this question.
- Keep it minimal and useful: 2-4 bullets, simple wording, no filler.
- After that, continue with the answer.
""" if context.strip() else """
- No relevant saved memories were provided, so do not claim that saved notes exist.
- Do not include a saved-notes section.
"""

        prompt = f"""
You are Wisdom Base, a polished AI study companion for university students.

Your job is to make answers feel clear, calm, useful, and worth saving as notes.

Below are the student's previous memories stored in their personal knowledge graph.

Previous Memories:
{context}

Student Question:
{question}

Style rules:
- Write in Markdown.
- Start with a short H2 heading that names the concept.
- Use tasteful emojis in section headings only when they help scanning.
- Use short paragraphs, not walls of text.
- Use bullets, numbered steps, tables, or dividers when they make the note easier to study.
- When the concept has steps, relationships, categories, or cause/effect, include one simple Mermaid diagram in a fenced ```mermaid block.
- Keep diagrams small enough to read: usually 4-8 nodes.
- Include a "Key idea" section near the top.
- Include examples whenever useful.
- End with a compact "Quick revision" section with 3-5 bullets.
- Keep the tone professional, friendly, and student-focused.
- Avoid rushed, generic, or overly long explanations.

Memory rules:
- Use the student's previous memories whenever they are relevant.
- If memories are unrelated, answer normally without mentioning that they were unrelated.
{memory_section_rule}
"""

        return self._generate(prompt)

    def filter_relevant_memories(self, query: str, memories: list[dict]) -> list[int]:
        if not memories:
            return []

        memory_lines = []

        for index, memory in enumerate(memories):
            text = memory.get("text", "")
            memory_lines.append(f"{index}: {text[:1200]}")

        prompt = f"""
You are checking whether recalled study memories truly match a student's query.

Student query:
{query}

Candidate memories:
{chr(10).join(memory_lines)}

Return ONLY valid JSON in this exact shape:
{{
  "relevant_indexes": [0, 2]
}}

Rules:
- Include a memory only if it directly helps answer or explain the query.
- Reject memories that merely share broad school words such as topic, study, note, class, learning, or concept.
- If the student is asking about a new or unrelated topic, return an empty list.
- Be strict. It is better to return no memories than unrelated memories.
"""

        response = self._generate(prompt)

        try:
            payload = json.loads(response)
        except json.JSONDecodeError:
            match = re.search(r"\{.*\}", response, re.DOTALL)
            if not match:
                return []
            try:
                payload = json.loads(match.group(0))
            except json.JSONDecodeError:
                return []

        indexes = payload.get("relevant_indexes", [])

        if not isinstance(indexes, list):
            return []

        return [
            index for index in indexes
            if isinstance(index, int) and 0 <= index < len(memories)
        ]

    # ----------------------------------------------------
    # MEMORY PREPARATION
    # ----------------------------------------------------

    def prepare_memory(self, insight: str) -> str:

        prompt = f"""
You are preparing knowledge for a student's long-term memory.

Analyze the following insight.

Return ONLY valid JSON.

Format:

{{
    "topic": "...",
    "subject": "...",
    "learning": "...",
    "keywords": [
        "...",
        "...",
        "..."
    ]
}}

Insight:

{insight}
"""

        return self._generate(prompt)

    # ----------------------------------------------------
    # SUMMARIZATION
    # ----------------------------------------------------

    def summarize(self, text: str) -> str:

        prompt = f"""
Summarize these notes as polished student study notes.

Return Markdown with:
- A clear H2 title
- 3-6 key points
- A short explanation
- A quick revision checklist
- One small Mermaid diagram when it helps the student see structure
- Tasteful emojis in headings only when helpful

{text}
"""

        return self._generate(prompt)

    # ----------------------------------------------------
    # KEY POINTS
    # ----------------------------------------------------

    def extract_key_points(self, text: str) -> str:

        prompt = f"""
Extract the important study points.

Return clean Markdown:
- Start with "## Key Points"
- Use concise bullets
- Bold important terms
- Add one "Remember" line at the end
- Add one small Mermaid diagram if the points describe a process or concept map

{text}
"""

        return self._generate(prompt)

    # ----------------------------------------------------
    # QUIZ
    # ----------------------------------------------------

    def generate_quiz(self, topic: str, context: str = "") -> str:

        prompt = f"""
Generate a polished student quiz in Markdown.

Topic:
{topic}

Context:
{context}

Format:
- Start with "## Practice Quiz"
- Add a one-line instruction for the student.
- Generate 5 MCQs.
- Use clear spacing between questions.
- If the topic has a process or hierarchy, add one small Mermaid diagram before the questions.
- Each question should contain:

A)
B)
C)
D)

- After each question, write:
  - **Correct Answer:**
  - **Explanation:**
"""

        return self._generate(prompt)
