from typing import Any

from pydantic import BaseModel


# ----------------------------
# Generic API Response
# ----------------------------

class APIResponse(BaseModel):
    success: bool
    message: str
    data: Any | None = None


# ----------------------------
# Chat
# ----------------------------

class ChatRequest(BaseModel):
    question: str


# ----------------------------
# Save Insight
# ----------------------------

class SaveInsightRequest(BaseModel):
    insight: str


# ----------------------------
# Search
# ----------------------------

class SearchRequest(BaseModel):
    query: str


# ----------------------------
# Quiz
# ----------------------------

class QuizRequest(BaseModel):
    topic: str


