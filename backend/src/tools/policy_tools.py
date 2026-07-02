"""Policy tools — compliance evaluation used by PolicyAgent."""
from __future__ import annotations
from langchain_core.tools import tool
from src.services import datasource


def _get_item(item_type: str, item_id: str) -> dict | None:
    loaders = {"flight": datasource.flights, "hotel": datasource.hotels, "car": datasource.cars}
    loader = loaders.get(item_type)
    if not loader:
        return None
    for item in loader():
        if item["id"] == item_id:
            return item
    return None


@tool
def evaluate_policy(traveler_id: str, item_type: str, item_id: str) -> dict:
    """
    Evaluate whether the selected item complies with the traveler's travel policy.
    Returns: {approved, violations, warnings, override_available, override_approver}
    """
    profile = datasource.traveler_profile()
    pol = datasource.policy()
    item = _get_item(item_type, item_id)
    rules = pol["rules"].get(item_type, {})

    violations: list[str] = []
    warnings: list[str] = []

    if not item:
        return {"approved": False, "violations": [f"{item_type} {item_id} not found"], "warnings": [],
                "override_available": False, "override_approver": None}

    if item_type == "flight":
        # cabin class
        allowed_cabins = rules.get("allowed_cabins", [])
        if allowed_cabins and item.get("cabin") not in allowed_cabins:
            violations.append(
                f"Cabin '{item['cabin']}' not allowed. Allowed: {', '.join(allowed_cabins)}."
            )
        # price cap
        price_cap = rules.get("max_price_international", 9999)
        if item["price"] > price_cap:
            violations.append(
                f"Flight price ${item['price']} exceeds policy cap of ${price_cap}."
            )
        # preferred airline (warning only)
        preferred = rules.get("preferred_airlines", [])
        if preferred and item["airline"] not in preferred:
            warnings.append(f"'{item['airline']}' is not a preferred airline.")

    elif item_type == "hotel":
        cap = rules.get("max_price_per_night_international", 9999)
        if item["price_per_night"] > cap:
            violations.append(
                f"Hotel rate ${item['price_per_night']}/night exceeds policy cap of ${cap}/night."
            )
        min_rating = rules.get("allowed_ratings_min", 0)
        if item["rating"] < min_rating:
            violations.append(f"Hotel rating {item['rating']} below minimum {min_rating}.")
        preferred_chains = rules.get("preferred_chains", [])
        if preferred_chains and item["chain"] not in preferred_chains:
            warnings.append(f"'{item['chain']}' is not a preferred hotel chain.")

    elif item_type == "car":
        cap = rules.get("max_daily_rate", 9999)
        if item["daily_rate"] > cap:
            violations.append(
                f"Car daily rate ${item['daily_rate']} exceeds policy cap of ${cap}/day."
            )
        allowed_types = rules.get("allowed_types", [])
        if allowed_types and item["car_type"] not in allowed_types:
            violations.append(
                f"Car type '{item['car_type']}' not allowed. Allowed: {', '.join(allowed_types)}."
            )
        if rules.get("luxury_allowed") is False and item["car_type"] == "luxury":
            violations.append("Luxury car rentals are not permitted under current policy.")
        if rules.get("insurance_required") and not item.get("insurance_included"):
            violations.append("Insurance must be included in the rental.")

    approved = len(violations) == 0
    return {
        "approved": approved,
        "violations": violations,
        "warnings": warnings,
        "override_available": pol["override"]["allowed"],
        "override_approver": pol["override"]["approval_email"] if not approved else None,
    }
