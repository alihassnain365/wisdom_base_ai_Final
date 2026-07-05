from app.services.gemini_service import GeminiService

g = GeminiService()

print("=" * 50)
print("Testing ask()")
print("=" * 50)

print(g.ask("What is Binary Search?"))

print("\n")

print("=" * 50)
print("Testing prepare_memory()")
print("=" * 50)

print(
    g.prepare_memory(
        "Binary Search only works on sorted arrays."
    )
)