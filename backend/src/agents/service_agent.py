"""Service Agent — writes itinerary and simulates confirmation email on approval."""
from __future__ import annotations
from datetime import datetime
from src.models.booking import BookingDecision
from src.models.service import AgentTrace
from src.tools.service_tools import send_confirmation_email, write_itinerary


def run_service_agent(
    decision: BookingDecision, traveler_id: str
) -> tuple[dict, list[AgentTrace]]:
    """
    Service Agent entry-point — only called when BookingDecision.approved is True.
    1. Writes itinerary entry.
    2. Simulates sending confirmation email.
    Returns combined service result and traces.
    """
    traces: list[AgentTrace] = []

    def _trace(event: str, payload: dict | None = None) -> None:
        traces.append(
            AgentTrace(
                trace_id=decision.trace_id, agent="ServiceAgent", event=event, payload=payload
            )
        )

    _trace("service_started", {"booking_id": decision.booking_id})

    booked_at = datetime.utcnow().isoformat()

    itinerary_result = write_itinerary.invoke(
        {
            "booking_id": decision.booking_id,
            "trace_id": decision.trace_id,
            "traveler_id": traveler_id,
            "item_type": decision.item_type,
            "item_id": decision.item_id,
            "confirmed_price": decision.confirmed_price,
            "currency": decision.currency,
        }
    )
    _trace("itinerary_written", itinerary_result)

    email_result = send_confirmation_email.invoke(
        {
            "booking_id": decision.booking_id,
            "trace_id": decision.trace_id,
            "traveler_id": traveler_id,
            "item_type": decision.item_type,
            "item_id": decision.item_id,
            "confirmed_price": decision.confirmed_price,
            "currency": decision.currency,
            "booked_at": booked_at,
        }
    )
    _trace("email_simulated", email_result)
    _trace("service_completed", {"booking_id": decision.booking_id})

    return {
        "booking_id": decision.booking_id,
        "itinerary": itinerary_result,
        "email": email_result,
        "booked_at": booked_at,
    }, traces
