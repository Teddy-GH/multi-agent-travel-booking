"""Policy & Compliance Agent — evaluates a booking request against travel policy."""
from __future__ import annotations
from src.models.booking import BookingRequest, PolicyDecision
from src.tools.policy_tools import evaluate_policy
from src.models.service import AgentTrace


def run_policy_agent(request: BookingRequest) -> tuple[PolicyDecision, list[AgentTrace]]:
    """
    Policy Agent entry-point.
    Runs in parallel with BookingAgent price revalidation.
    """
    traces: list[AgentTrace] = []

    def _trace(event: str, payload: dict | None = None) -> None:
        traces.append(
            AgentTrace(trace_id=request.trace_id, agent="PolicyAgent", event=event, payload=payload)
        )

    _trace("policy_check_started", {"item_type": request.item_type, "item_id": request.item_id})

    result = evaluate_policy.invoke(
        {
            "traveler_id": request.traveler_id,
            "item_type": request.item_type,
            "item_id": request.item_id,
        }
    )

    decision = PolicyDecision(
        approved=result["approved"],
        item_type=request.item_type,
        item_id=request.item_id,
        violations=result["violations"],
        warnings=result["warnings"],
        override_available=result["override_available"],
        override_approver=result["override_approver"],
    )

    _trace(
        "policy_check_completed",
        {"approved": decision.approved, "violations": decision.violations},
    )

    return decision, traces
