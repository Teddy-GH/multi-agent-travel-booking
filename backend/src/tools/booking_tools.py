"""Booking tools — price revalidation used by BookingAgent."""
from __future__ import annotations
from langchain_core.tools import tool
from src.services import datasource


def _find_item(item_type: str, item_id: str) -> dict | None:
    loaders = {"flight": datasource.flights, "hotel": datasource.hotels, "car": datasource.cars}
    loader = loaders.get(item_type)
    if not loader:
        return None
    for item in loader():
        if item["id"] == item_id:
            return item
    return None


@tool
def revalidate_price(item_type: str, item_id: str, selected_price: float) -> dict:
    """
    Revalidate that the item is still available and check if price has changed.
    Returns: {available, current_price, price_changed, delta}
    """
    item = _find_item(item_type, item_id)
    if not item:
        return {"available": False, "current_price": 0, "price_changed": False, "delta": 0}

    price_field = {"flight": "price", "hotel": "total_price", "car": "total_cost"}[item_type]
    avail_field = {"flight": "available_seats", "hotel": "available_rooms", "car": "available"}[item_type]

    current_price = item[price_field]
    available = item[avail_field] if isinstance(item[avail_field], bool) else item[avail_field] > 0
    price_changed = abs(current_price - selected_price) > 0.01
    delta = round(current_price - selected_price, 2)

    return {
        "available": available,
        "current_price": current_price,
        "price_changed": price_changed,
        "delta": delta,
    }
