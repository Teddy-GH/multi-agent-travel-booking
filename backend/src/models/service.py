from __future__ import annotations
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field
import uuid


class ServiceNotification(BaseModel):
    notification_id: str = Field(default_factory=lambda: str(uuid.uuid4())[:8].upper())
    booking_id: str
    traveler_id: str
    traveler_email: str
    subject: str
    body: str
    sent_at: datetime = Field(default_factory=datetime.utcnow)
    status: str = "simulated"


class ItineraryEntry(BaseModel):
    itinerary_id: str = Field(default_factory=lambda: str(uuid.uuid4())[:8].upper())
    booking_id: str
    trace_id: str
    traveler_id: str
    item_type: str
    item_id: str
    item_summary: str
    confirmed_price: float
    currency: str
    created_at: datetime = Field(default_factory=datetime.utcnow)


class AgentTrace(BaseModel):
    trace_id: str
    agent: str
    event: str
    payload: Optional[dict] = None
    timestamp: datetime = Field(default_factory=datetime.utcnow)
