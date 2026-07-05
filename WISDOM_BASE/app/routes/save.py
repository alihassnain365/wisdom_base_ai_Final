from fastapi import APIRouter

from app.controllers.main_controller import MainController
from app.models.schemas import APIResponse, SaveInsightRequest

router = APIRouter()
controller = MainController()


@router.post("/save-insight", response_model=APIResponse)
async def save_insight(request: SaveInsightRequest):
    result = await controller.save_insight(request.insight)
    return APIResponse(success=True, message="Insight saved successfully.", data=result)
