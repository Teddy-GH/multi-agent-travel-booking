"""Search tools — used by SearchAgent to query local JSON inventory."""
from __future__ import annotations
from langchain_core.tools import tool
from src.services import datasource


@tool
def search_flights(destination_city: str, origin_city: str = "") -> list[dict]:
    """Search available flights. Filter by destination_city and optionally origin_city."""
    dest = destination_city.lower()
    orig = origin_city.lower()
    results = []
    for f in datasource.flights():
        match_dest = dest in f["destination_city"].lower() or dest in f["destination"].lower()
        match_orig = not orig or orig in f["origin_city"].lower() or orig in f["origin"].lower()
        if match_dest and match_orig:
            results.append(f)
    return results


@tool
def search_hotels(city: str) -> list[dict]:
    """Search available hotels in a city."""
    target = city.lower()
    return [h for h in datasource.hotels() if target in h["city"].lower()]


@tool
def search_cars(city: str) -> list[dict]:
    """Search available rental cars for pickup in a city."""
    target = city.lower()
    return [c for c in datasource.cars() if target in c["pickup_location"].lower()]
