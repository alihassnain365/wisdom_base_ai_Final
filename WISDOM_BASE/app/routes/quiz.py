from fastapi import APIRouter

from app.controllers.main_controller import MainController
from app.models.schemas import APIResponse, QuizRequest

router = APIRouter()
controller = MainController()


@router.post("/quiz", response_model=APIResponse)
async def quiz(request: QuizRequest):
    result = await controller.generate_quiz(request.topic)
    return APIResponse(success=True, message="Quiz generated successfully.", data=result)
