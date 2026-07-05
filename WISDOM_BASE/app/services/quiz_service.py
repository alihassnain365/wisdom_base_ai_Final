from app.services.gemini_service import GeminiService


class QuizService:
    def __init__(self):
        self.gemini = GeminiService()

    def generate(self, topic: str, context: str = "") -> str:
        return self.gemini.generate_quiz(topic=topic, context=context)
