"""Service tools — simulated email + itinerary write used by ServiceAgent."""
from __future__ import annotations
from langchain_core.tools import tool
from src.services import datasource
from src.models.service import ServiceNotification, ItineraryEntry


_EMAIL_TEMPLATE = """
Dear {traveler_name},

Your travel booking has been confirmed!

Booking ID   : {booking_id}
Type         : {item_type_label}
Reference    : {item_id}
Total Cost   : {currency} {price}
Booked At    : {booked_at}

Thank you for using Internova Travel.
Safe travels!

– Internova Travel Team
""".strip()


def _label(item_type: str) -> str:
    return {"flight": "Flight", "hotel": "Hotel Stay", "car": "Car Rental"}.get(item_type, item_type.title())


@tool
def send_confirmation_email(
    booking_id: str,
    trace_id: str,
    traveler_id: str,
    item_type: str,
    item_id: str,
    confirmed_price: float,
    currency: str,
    booked_at: str,
) -> dict:
    """Simulate sending a confirmation email to the traveler and log it locally."""
    profile = datasource.traveler_profile()

    body = _EMAIL_TEMPLATE.format(
        traveler_name=profile["name"],
        booking_id=booking_id,
        item_type_label=_label(item_type),
        item_id=item_id,
        currency=currency,
        price=confirmed_price,
        booked_at=booked_at,
    )

    notification = ServiceNotification(
        booking_id=booking_id,
        traveler_id=traveler_id,
        traveler_email=profile["email"],
        subject=f"Booking Confirmation – {_label(item_type)} [{booking_id}]",
        body=body,
    )
    datasource.append_notification(notification.model_dump())
    return {"notification_id": notification.notification_id, "email": profile["email"], "status": "simulated"}


@tool
def write_itinerary(
    booking_id: str,
    trace_id: str,
    traveler_id: str,
    item_type: str,
    item_id: str,
    confirmed_price: float,
    currency: str,
) -> dict:
    """Append the confirmed booking to the local itinerary store."""
    loaders = {"flight": datasource.flights, "hotel": datasource.hotels, "car": datasource.cars}
    loader = loaders.get(item_type)
    item = next((i for i in loader() if i["id"] == item_id), {})
    summary_fields = {
        "flight": lambda i: f"{i.get('airline')} {i.get('flight_number')} – {i.get('origin')} → {i.get('destination')}",
        "hotel": lambda i: f"{i.get('name')}, {i.get('city')} ({i.get('nights')} nights)",
        "car": lambda i: f"{i.get('provider')} {i.get('model')} ({i.get('rental_days')} days)",
    }
    summary = summary_fields[item_type](item) if item else f"{item_type.title()} {item_id}"

    entry = ItineraryEntry(
        booking_id=booking_id,
        trace_id=trace_id,
        traveler_id=traveler_id,
        item_type=item_type,
        item_id=item_id,
        item_summary=summary,
        confirmed_price=confirmed_price,
        currency=currency,
    )
    datasource.append_itinerary(entry.model_dump())
    return {"itinerary_id": entry.itinerary_id, "summary": summary}
