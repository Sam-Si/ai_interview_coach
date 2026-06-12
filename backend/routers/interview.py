from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from services.llm_service import get_next_interviewer_message

router = APIRouter(prefix="/api/interview", tags=["interview"])

class InterviewMessage(BaseModel):
    role: str
    content: str

class InterviewNextRequest(BaseModel):
    topic: str
    difficulty: str
    conversation_history: list[InterviewMessage]

@router.post("/next")
async def next_question(request: InterviewNextRequest):
    try:
        # Convert pydantic schemas to native list of dicts for the service
        history = [msg.model_dump() for msg in request.conversation_history]
        response_text, is_complete = get_next_interviewer_message(
            topic=request.topic,
            difficulty=request.difficulty,
            conversation_history=history
        )
        return {"content": response_text, "is_complete": is_complete}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
