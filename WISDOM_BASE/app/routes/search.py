from fastapi import APIRouter

from app.controllers.main_controller import MainController
from app.models.schemas import APIResponse, SearchRequest

router = APIRouter()
controller = MainController()


@router.post("/search", response_model=APIResponse)
async def search(request: SearchRequest):
    result = await controller.search(request.query)
    return APIResponse(success=True, message="Results found.", data=result)
