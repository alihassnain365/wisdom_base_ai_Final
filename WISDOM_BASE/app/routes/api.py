from fastapi import APIRouter

from app.controllers.main_controller import MainController
from app.models.schemas import (
    APIResponse,
    ChatRequest,
    SaveInsightRequest,
    SearchRequest,
    QuizRequest,
)

router = APIRouter()

controller = MainController()


@router.post("/chat", response_model=APIResponse)
async def chat(request: ChatRequest):

    result = await controller.chat(request.question)

    return APIResponse(
        success=True,
        message="Answer generated successfully.",
        data=result
    )


@router.post("/save-insight", response_model=APIResponse)
async def save_insight(request: SaveInsightRequest):

    result = await controller.save_insight(request.insight)

    return APIResponse(
        success=True,
        message="Insight saved successfully.",
        data=result
    )


@router.post("/search", response_model=APIResponse)
async def search(request: SearchRequest):

    result = await controller.search(request.query)

    return APIResponse(
        success=True,
        message="Results found.",
        data=result
    )


@router.post("/quiz", response_model=APIResponse)
async def quiz(request: QuizRequest):

    result = await controller.generate_quiz(request.topic)

    return APIResponse(
        success=True,
        message="Quiz generated successfully.",
        data=result
    )