"""Shared datasource loader - reads local JSON files."""
from __future__ import annotations
import json
from pathlib import Path
from functools import lru_cache
from typing import Any

_BASE = Path(__file__).parent.parent.parent / "data"


def _load(filename: str) -> Any:
    with open(_BASE / filename, "r", encoding="utf-8-sig") as fh:
        return json.load(fh)


def _save(filename: str, data: Any) -> None:
    with open(_BASE / filename, "w", encoding="utf-8") as fh:
        json.dump(data, fh, indent=2, default=str)


def flights() -> list[dict]:
    return _load("flights.json")


def hotels() -> list[dict]:
    return _load("hotels.json")


def cars() -> list[dict]:
    return _load("cars.json")


def traveler_profile() -> dict:
    return _load("traveler_profile.json")


def policy() -> dict:
    return _load("policy.json")


def itinerary() -> dict:
    return _load("itinerary.json")


def notifications() -> dict:
    return _load("notifications.json")


def append_itinerary(entry: dict) -> None:
    data = itinerary()
    data["itineraries"].append(entry)
    _save("itinerary.json", data)


def append_notification(entry: dict) -> None:
    data = notifications()
    data["notifications"].append(entry)
    _save("notifications.json", data)
