from __future__ import annotations
from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field


class FlightOffer(BaseModel):
    id: str
    airline: str
    flight_number: str
    origin: str
    destination: str
    origin_city: str
    destination_city: str
    departure: datetime
    arrival: datetime
    duration_hours: float
    cabin: str
    price: float
    currency: str = "USD"
    available_seats: int
    stops: int = 0
    stopover_city: Optional[str] = None
    amenities: List[str] = Field(default_factory=list)
    baggage_allowance: str
    refundable: bool


class HotelOffer(BaseModel):
    id: str
    name: str
    chain: str
    location: str
    city: str
    country: str
    check_in: str
    check_out: str
    nights: int
    room_type: str
    room_description: str
    price_per_night: float
    total_price: float
    currency: str = "USD"
    available_rooms: int
    rating: float
    review_count: int
    amenities: List[str] = Field(default_factory=list)
    breakfast_included: bool = False
    refundable: bool


class CarOffer(BaseModel):
    id: str
    provider: str
    car_type: str
    model: str
    pickup_location: str
    dropoff_location: str
    pickup_date: str
    dropoff_date: str
    rental_days: int
    daily_rate: float
    total_cost: float
    currency: str = "USD"
    mileage: str
    insurance_included: bool
    fuel_policy: str
    seats: int
    transmission: str
    features: List[str] = Field(default_factory=list)
    available: bool = True


class SearchRequest(BaseModel):
    destination_city: str
    origin_city: Optional[str] = None
    check_in: Optional[str] = None
    check_out: Optional[str] = None
    passengers: int = 1
    search_type: str = "all"   # all | flight | hotel | car


class SearchResult(BaseModel):
    flights: List[FlightOffer] = Field(default_factory=list)
    hotels: List[HotelOffer] = Field(default_factory=list)
    cars: List[CarOffer] = Field(default_factory=list)
    trace_id: str
