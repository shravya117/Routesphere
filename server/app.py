import logging
import os
import sys
from datetime import datetime, timezone
from functools import lru_cache
from typing import Dict, List, Tuple

from flask import Flask, jsonify, request
from flask_cors import CORS

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

from Roadways.roadway import get_road_route
from RailRoute.rail_route import get_rail_route
from SeaRoute.sea_routes import get_sea_route
from airways.airport import get_air_route

app = Flask(__name__)
CORS(app)
logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.INFO)

MODE_FETCHERS = {
    "road": get_road_route,
    "rail": get_rail_route,
    "sea": get_sea_route,
    "air": get_air_route,
}

MODE_CAPACITY = {
    "road": {"volume_cm3": 40000000, "weight_kg": 10000},
    "rail": {"volume_cm3": 80000000, "weight_kg": 30000},
    "sea": {"volume_cm3": 600000000, "weight_kg": 100000},
    "air": {"volume_cm3": 12000000, "weight_kg": 2000},
}

OPTIMIZATION_WEIGHTS = {
    "best": {"cost": 1, "time": 1, "emission": 1},
    "economic": {"cost": 3, "time": 1, "emission": 1},
    "fastest": {"cost": 1, "time": 3, "emission": 1},
    "emissionless": {"cost": 1, "time": 1, "emission": 3},
}


def adjust_segment(segment: Dict, mode: str, pkg_volume: float, pkg_weight: float) -> Dict:
    """Scale cost and emission by payload utilization."""
    capacity = MODE_CAPACITY[mode]
    vol_ratio = pkg_volume / capacity["volume_cm3"]
    weight_ratio = pkg_weight / capacity["weight_kg"]
    load_factor = max(max(vol_ratio, weight_ratio), 0.05)

    adjusted = segment.copy()
    adjusted["cost_inr"] = round(segment["cost_inr"] * load_factor, 2)
    adjusted["emissions_kg"] = round(segment["emissions_kg"] * load_factor, 2)
    adjusted["load_factor"] = round(load_factor, 3)
    return adjusted


def summarize_route(segments: List[Dict]) -> Dict:
    totals = {
        "total_cost": 0.0,
        "total_duration": 0.0,
        "total_emissions": 0.0,
        "total_distance": 0.0,
        "segment_count": len(segments),
    }
    for seg in segments:
        totals["total_cost"] += seg.get("cost_inr", 0)
        totals["total_duration"] += seg.get("duration_hr", 0)
        totals["total_emissions"] += seg.get("emissions_kg", 0)
        totals["total_distance"] += seg.get("distance_km", 0)
    return {k: round(v, 2) if isinstance(v, float) else v for k, v in totals.items()}


def calculate_weighted_score(totals: Dict, weights: Dict[str, float]) -> float:
    return (
        weights["cost"] * totals["total_cost"]
        + weights["time"] * totals["total_duration"]
        + weights["emission"] * totals["total_emissions"]
    )


@lru_cache(maxsize=1)
def _ping_fetchers() -> bool:
    """Warm up imports so first request is faster."""
    return True


def aggregate_routes(source: str, destination: str, length: float, width: float,
                     height: float, weight: float) -> Tuple[Dict, Dict, Dict]:
    pkg_volume = length * width * height
    routes_by_mode: Dict[str, List[Dict]] = {}
    mode_summaries: Dict[str, Dict] = {}
    diagnostics: Dict[str, str] = {}

    for mode, fetcher in MODE_FETCHERS.items():
        try:
            segments = fetcher(source, destination)
            if not segments:
                diagnostics[mode] = "no_segments"
                continue
            adjusted = [adjust_segment(seg, mode, pkg_volume, weight) for seg in segments]
            routes_by_mode[mode] = adjusted
            mode_summaries[mode] = summarize_route(adjusted)
        except Exception as exc:  # pragma: no cover - defensive logging
            logger.exception("%s fetch failed", mode)
            diagnostics[mode] = str(exc)

    aggregated: Dict[str, List[Dict]] = {key: [] for key in OPTIMIZATION_WEIGHTS}
    for profile, weights in OPTIMIZATION_WEIGHTS.items():
        best_mode = None
        best_score = float("inf")
        for mode, totals in mode_summaries.items():
            score = calculate_weighted_score(totals, weights)
            if score < best_score:
                best_score = score
                best_mode = mode
        if best_mode:
            aggregated[profile] = routes_by_mode[best_mode]

    return aggregated, mode_summaries, diagnostics


@app.route("/health", methods=["GET"])
def health_check():
    _ping_fetchers()
    return jsonify({"status": "ok", "time": datetime.now(timezone.utc).isoformat()})


@app.route("/get-routes", methods=["GET"])
def get_routes():
    source = request.args.get("source")
    destination = request.args.get("destination")
    length = request.args.get("length", type=float, default=50)
    width = request.args.get("width", type=float, default=50)
    height = request.args.get("height", type=float, default=50)
    weight = request.args.get("weight", type=float, default=10)

    if not source or not destination:
        return jsonify({"error": "source and destination are required"}), 400

    if any(dim <= 0 for dim in [length, width, height, weight]):
        return jsonify({"error": "package dimensions must be positive"}), 400

    aggregated, summaries, diagnostics = aggregate_routes(
        source, destination, length, width, height, weight
    )

    if not any(aggregated.values()):
        return jsonify({
            "error": "no_routes",
            "details": diagnostics or "No transport mode returned a valid route",
        }), 502

    response = {
        **aggregated,
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "requested": {
            "source": source,
            "destination": destination,
            "dimensions_cm": {"length": length, "width": width, "height": height},
            "weight_kg": weight,
        },
        "modeSummaries": summaries,
        "diagnostics": diagnostics,
        "availableModes": list(summaries.keys()),
    }
    return jsonify(response)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
