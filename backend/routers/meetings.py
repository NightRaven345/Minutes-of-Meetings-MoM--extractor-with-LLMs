from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime
import uuid

import models, schemas
from database import get_db
from services.ollama_service import extract_meeting_data

router = APIRouter(
    prefix="/api/meetings",
    tags=["meetings"]
)

@router.post("/upload", response_model=schemas.MeetingUploadResponse)
async def upload_meeting(
    title: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    try:
        content = await file.read()
        transcript = content.decode("utf-8")
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error reading file: {e}")

    # Extract data using Ollama
    extracted_data = extract_meeting_data(transcript, title)
    
    # Save to database
    new_meeting = models.Meeting(
        title=title,
        transcript=transcript,
        summary=extracted_data.get("summary", "")
    )
    db.add(new_meeting)
    db.commit()
    db.refresh(new_meeting)

    # Save Action Items
    for ai in extracted_data.get("action_items", []):
        due_date = ai.get("due_date")
        # Basic validation for date parsing, if it fails, set to None
        parsed_date = None
        if due_date:
            try:
                parsed_date = datetime.strptime(due_date, "%Y-%m-%d").date()
            except ValueError:
                pass

        action_item = models.ActionItem(
            meeting_id=new_meeting.id,
            task=ai.get("task", ""),
            owner=ai.get("owner", ""),
            due_date=parsed_date,
            priority=ai.get("priority", "")
        )
        db.add(action_item)

    # Save Decisions
    for dec in extracted_data.get("decisions", []):
        if isinstance(dec, str):
            decision = models.Decision(
                meeting_id=new_meeting.id,
                decision=dec
            )
            db.add(decision)

    # Save Risks
    for rsk in extracted_data.get("risks", []):
        if isinstance(rsk, str):
            risk = models.Risk(
                meeting_id=new_meeting.id,
                description=rsk
            )
            db.add(risk)

    db.commit()
    
    return {"status": "success", "meeting_id": new_meeting.id}

@router.get("/", response_model=List[schemas.MeetingResponse])
def get_meetings(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    meetings = db.query(models.Meeting).order_by(models.Meeting.created_at.desc()).offset(skip).limit(limit).all()
    return meetings

@router.get("/{meeting_id}", response_model=schemas.MeetingResponse)
def get_meeting(meeting_id: uuid.UUID, db: Session = Depends(get_db)):
    meeting = db.query(models.Meeting).filter(models.Meeting.id == meeting_id).first()
    if meeting is None:
        raise HTTPException(status_code=404, detail="Meeting not found")
    return meeting

@router.delete("/{meeting_id}", status_code=204)
def delete_meeting(meeting_id: uuid.UUID, db: Session = Depends(get_db)):
    meeting = db.query(models.Meeting).filter(models.Meeting.id == meeting_id).first()
    if meeting is None:
        raise HTTPException(status_code=404, detail="Meeting not found")
    db.delete(meeting)
    db.commit()
    return None
