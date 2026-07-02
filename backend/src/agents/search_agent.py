"""Search Agent — queries JSON inventory and returns air/car/hotel options."""
from __future__ import annotations
import uuid
from src.models.inventory import SearchRequest, SearchResult, FlightOffer, HotelOffer, CarOffer
from src.tools.search_tools import search_flights, search_hotels, search_cars
from src.models.service import AgentTrace


def run_search_agent(request: SearchRequest) -> tuple[SearchResult, list[AgentTrace]]:
    """
    Search Agent entry-point.
    Calls tool functions to pull matching inventory from JSON datasource.
    Returns a SearchResult and a list of trace events.
    """
    trace_id = str(uuid.uuid4())[:8].upper()
    traces: list[AgentTrace] = []

    def _trace(event: str, payload: dict | None = None) -> None:
        traces.append(AgentTrace(trace_id=trace_id, agent="SearchAgent", event=event, payload=payload))

    _trace("search_started", {"request": request.model_dump()})

    flights: list[FlightOffer] = []
    hotels: list[HotelOffer] = []
    cars: list[CarOffer] = []

    if request.search_type in ("all", "flight"):
        raw = search_flights.invoke(
            {"destination_city": request.destination_city, "origin_city": request.origin_city or ""}
        )
        flights = [FlightOffer(**f) for f in raw]
        _trace("flights_found", {"count": len(flights)})

    if request.search_type in ("all", "hotel"):
        raw = search_hotels.invoke({"city": request.destination_city})
        hotels = [HotelOffer(**h) for h in raw]
        _trace("hotels_found", {"count": len(hotels)})

    if request.search_type in ("all", "car"):
        raw = search_cars.invoke({"city": request.destination_city})
        cars = [CarOffer(**c) for c in raw]
        _trace("cars_found", {"count": len(cars)})

    result = SearchResult(flights=flights, hotels=hotels, cars=cars, trace_id=trace_id)
    _trace("search_completed", {"flights": len(flights), "hotels": len(hotels), "cars": len(cars)})

    return result, traces
