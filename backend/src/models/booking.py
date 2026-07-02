from __future__ import annotations
from datetime import datetime
from typing import Optional, Literal
from pydantic import BaseModel, Field
import uuid


class BookingRequest(BaseModel):
    trace_id: str
    traveler_id: str
    item_type: Literal["flight", "hotel", "car"]
    item_id: str
    # snapshot of selected price at time of search
    selected_price: float
    currency: str = "USD"


class PolicyDecision(BaseModel):
    approved: bool
    item_type: str
    item_id: str
    violations: list[str] = Field(default_factory=list)
    warnings: list[str] = Field(default_factory=list)
    override_available: bool = False
    override_approver: Optional[str] = None


class BookingDecision(BaseModel):
    trace_id: str
    approved: bool
    booking_id: Optional[str] = None
    item_type: str
    item_id: str
    confirmed_price: Optional[float] = None
    currency: str = "USD"
    # reasons for denial
    denial_reason: Optional[str] = None
    policy_violations: list[str] = Field(default_factory=list)
    # price changed between search and booking
    price_changed: bool = False
    original_price: Optional[float] = None
    new_price: Optional[float] = None
    # override info
    override_available: bool = False
    override_approver: Optional[str] = None


class ConfirmedBooking(BaseModel):
    booking_id: str = Field(default_factory=lambda: str(uuid.uuid4())[:8].upper())
    trace_id: str
    traveler_id: str
    item_type: str
    item_id: str
    confirmed_price: float
    currency: str
    status: Literal["confirmed", "pending", "cancelled"] = "confirmed"
    booked_at: datetime = Field(default_factory=datetime.utcnow)
