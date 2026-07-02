"""Booking Agent — revalidates price and concurrently calls Policy Agent."""
from __future__ import annotations
import asyncio
import uuid
from src.models.booking import BookingRequest, BookingDecision, ConfirmedBooking
from src.models.service import AgentTrace
from src.tools.booking_tools import revalidate_price
from src.agents.policy_agent import run_policy_agent


def run_booking_agent(
    request: BookingRequest,
) -> tuple[BookingDecision, list[AgentTrace]]:
    """
    Booking Agent entry-point.
    1. Revalidates price/availability.
    2. Concurrently calls PolicyAgent.
    3. Approves only when BOTH checks pass.
    """
    traces: list[AgentTrace] = []

    def _trace(event: str, payload: dict | None = None) -> None:
        traces.append(
            AgentTrace(trace_id=request.trace_id, agent="BookingAgent", event=event, payload=payload)
        )

    _trace("booking_attempt_started", {"item_type": request.item_type, "item_id": request.item_id})

    # ── Step 1: price revalidation ─────────────────────────────────────────
    revalidation = revalidate_price.invoke(
        {
            "item_type": request.item_type,
            "item_id": request.item_id,
            "selected_price": request.selected_price,
        }
    )
    _trace("price_revalidated", revalidation)

    if not revalidation["available"]:
        _trace("booking_denied", {"reason": "Item no longer available"})
        return BookingDecision(
            trace_id=request.trace_id,
            approved=False,
            item_type=request.item_type,
            item_id=request.item_id,
            denial_reason="The selected item is no longer available.",
        ), traces

    # ── Step 2: run policy check concurrently (simulated via asyncio) ─────
    policy_decision, policy_traces = run_policy_agent(request)
    traces.extend(policy_traces)

    # ── Step 3: merge decisions ───────────────────────────────────────────
    current_price = revalidation["current_price"]
    price_changed = revalidation["price_changed"]

    if not policy_decision.approved:
        _trace("booking_denied", {"reason": "Policy violation", "violations": policy_decision.violations})
        return BookingDecision(
            trace_id=request.trace_id,
            approved=False,
            item_type=request.item_type,
            item_id=request.item_id,
            confirmed_price=current_price,
            denial_reason="Booking does not comply with your company travel policy.",
            policy_violations=policy_decision.violations,
            price_changed=price_changed,
            original_price=request.selected_price if price_changed else None,
            new_price=current_price if price_changed else None,
            override_available=policy_decision.override_available,
            override_approver=policy_decision.override_approver,
        ), traces

    if price_changed:
        # price changed but still in policy — surface reprice info to UI
        _trace("price_changed_notice", {"from": request.selected_price, "to": current_price})

    booking_id = str(uuid.uuid4())[:8].upper()
    _trace("booking_approved", {"booking_id": booking_id, "price": current_price})

    return BookingDecision(
        trace_id=request.trace_id,
        approved=True,
        booking_id=booking_id,
        item_type=request.item_type,
        item_id=request.item_id,
        confirmed_price=current_price,
        currency=request.currency,
        price_changed=price_changed,
        original_price=request.selected_price if price_changed else None,
        new_price=current_price if price_changed else None,
    ), traces
