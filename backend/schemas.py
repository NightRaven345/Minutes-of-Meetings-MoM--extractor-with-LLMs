from pydantic import BaseModel, ConfigDict
from typing import List, Optional
from datetime import datetime, date
import uuid

class ActionItemBase(BaseModel):
    task: str
    owner: str
    due_date: Optional[date] = None
    priority: Optional[str] = None

class ActionItemResponse(ActionItemBase):
    id: uuid.UUID
    meeting_id: uuid.UUID

    model_config = ConfigDict(from_attributes=True)

class DecisionBase(BaseModel):
    decision: str

class DecisionResponse(DecisionBase):
    id: uuid.UUID
    meeting_id: uuid.UUID

    model_config = ConfigDict(from_attributes=True)

class RiskBase(BaseModel):
    description: str

class RiskResponse(RiskBase):
    id: uuid.UUID
    meeting_id: uuid.UUID

    model_config = ConfigDict(from_attributes=True)

class MeetingBase(BaseModel):
    title: str
    transcript: str

class MeetingResponse(MeetingBase):
    id: uuid.UUID
    summary: str
    created_at: datetime
    action_items: List[ActionItemResponse] = []
    decisions: List[DecisionResponse] = []
    risks: List[RiskResponse] = []

    model_config = ConfigDict(from_attributes=True)

class MeetingUploadResponse(BaseModel):
    status: str
    meeting_id: uuid.UUID
