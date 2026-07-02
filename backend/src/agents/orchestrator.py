"""
Orchestrator — coordinates the full agent pipeline:
  SearchAgent → BookingAgent + PolicyAgent (parallel) → ServiceAgent
"""
from __future__ import annotations
from src.models.inventory import SearchRequest
from src.models.booking import BookingRequest, BookingDecision
from src.agents.search_agent import run_search_agent
from src.agents.booking_agent import run_booking_agent
from src.agents.service_agent import run_service_agent
from src.models.service import AgentTrace


def search(request: SearchRequest) -> dict:
    result, traces = run_search_agent(request)
    return {
        "result": result.model_dump(),
        "traces": [t.model_dump() for t in traces],
    }


def book(request: BookingRequest) -> dict:
    decision, traces = run_booking_agent(request)

    service_result = None
    if decision.approved:
        service_result, service_traces = run_service_agent(decision, traveler_id=request.traveler_id)
        traces.extend(service_traces)

    return {
        "decision": decision.model_dump(),
        "service": service_result,
        "traces": [t.model_dump() for t in traces],
    }
