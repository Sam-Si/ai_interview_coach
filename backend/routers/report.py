from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from services.llm_service import generate_interview_report

router = APIRouter(prefix="/api/report", tags=["report"])

class InterviewMessage(BaseModel):
    role: str
    content: str

class ReportGenerateRequest(BaseModel):
    topic: str
    difficulty: str
    conversation_history: list[InterviewMessage]

@router.post("/generate")
async def get_report(request: ReportGenerateRequest):
    try:
        # Convert pydantic schemas to native list of dicts for the service
        history = [msg.model_dump() for msg in request.conversation_history]
        report = generate_interview_report(
            topic=request.topic,
            difficulty=request.difficulty,
            conversation_history=history
        )
        return report
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
