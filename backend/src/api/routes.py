"""FastAPI routes — /api/search and /api/book."""
from __future__ import annotations
from fastapi import APIRouter
from src.models.inventory import SearchRequest
from src.models.booking import BookingRequest
from src.agents import orchestrator
from src.services import datasource

router = APIRouter(prefix="/api")


@router.post("/search")
def search(request: SearchRequest):
    return orchestrator.search(request)


@router.post("/book")
def book(request: BookingRequest):
    return orchestrator.book(request)


@router.get("/itinerary/{traveler_id}")
def get_itinerary(traveler_id: str):
    data = datasource.itinerary()
    entries = [e for e in data["itineraries"] if e.get("traveler_id") == traveler_id]
    return {"itineraries": entries}


@router.get("/notifications/{traveler_id}")
def get_notifications(traveler_id: str):
    data = datasource.notifications()
    entries = [n for n in data["notifications"] if n.get("traveler_id") == traveler_id]
    return {"notifications": entries}


@router.get("/traveler")
def get_traveler():
    return datasource.traveler_profile()


@router.get("/policy")
def get_policy():
    return datasource.policy()
