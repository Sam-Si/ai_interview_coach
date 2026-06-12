from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import interview, report

app = FastAPI(
    title="AI Interview Coach API",
    description="Backend service for practicing coding, system design, and behavioral interviews.",
    version="1.0.0"
)

# Configure CORS to allow all origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(interview.router)
app.include_router(report.router)

@app.get("/")
def read_root():
    return {"status": "healthy", "service": "AI Interview Coach Backend"}
