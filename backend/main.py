from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base
from routers import meetings

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Meeting Action Item Extractor API",
    description="API for extracting action items, decisions, and risks from meeting transcripts using Ollama."
)

# Configure CORS for the frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this to frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(meetings.router)

@app.get("/")
def root():
    return {"message": "Meeting Action Item Extractor API is running."}
