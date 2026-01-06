# hybrid_route_aggregator.py
import json
import subprocess
import sys


def get_base_model_output(script_path, args):
    process = subprocess.Popen([sys.executable, script_path],
                               stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE,
                               text=True)

    # Send inputs as a single string
    input_data = "\n".join(args) + "\n"
    output, error = process.communicate(input=input_data)
    if error:
        print(f"Error from {script_path}:\n{error}")
    return output


def extract_json_segments(output):
    try:
        start = output.index("[")
        end = output.rindex("]") + 1
        json_str = output[start:end]
        return json.loads(json_str)
    except Exception as e:
        print("Failed to parse route segments:", e)
        return []


# Mode capacities in cm^3 and kg
MODE_CAPACITY = {
    "road": {"volume_cm3": 40000000, "weight_kg": 10000},   # e.g., truck
    "rail": {"volume_cm3": 80000000, "weight_kg": 30000},   # freight train car
    "sea": {"volume_cm3": 600000000, "weight_kg": 100000},  # shipping container
    "air": {"volume_cm3": 12000000, "weight_kg": 2000}       # cargo plane
}


def adjust_segment_emission_cost(segment, mode, pkg_volume, pkg_weight):
    cap = MODE_CAPACITY[mode]
    vol_ratio = pkg_volume / cap["volume_cm3"]
    wt_ratio = pkg_weight / cap["weight_kg"]
    load_factor = max(vol_ratio, wt_ratio)
    load_factor = max(load_factor, 0.05)  # avoid division by zero or too small

    segment["emissions_kg"] *= load_factor
    segment["cost_inr"] *= load_factor
    return segment


def calculate_score(route, weights):
    total = {"cost": 0, "time": 0, "emission": 0}
    for seg in route:
        total["cost"] += seg["cost_inr"]
        total["time"] += seg["duration_hr"]
        total["emission"] += seg["emissions_kg"]
    score = (weights["cost"] * total["cost"] +
             weights["time"] * total["time"] +
             weights["emission"] * total["emission"])
    return score, total


if __name__ == "__main__":
    source = input("Enter source location: ")
    destination = input("Enter destination location: ")
    length = float(input("Enter package length (cm): "))
    width = float(input("Enter package width (cm): "))
    height = float(input("Enter package height (cm): "))
    weight = float(input("Enter package weight (kg): "))

    pkg_volume = length * width * height

    print("\nGathering routes from all base models...\n")

    # Paths to base model scripts
    scripts = {
        "road": "./Roadways/roadway.py",
        "rail": "./RailRoute/rail_route.py",
        "sea": "./SeaRoute/sea_routes.py",
        "air": "./airways/airport.py"
    }

    # Collect all routes
    all_routes = []
    for mode, script in scripts.items():
        args = [source, destination]
        print(f"Calling {mode} model...")
        output = get_base_model_output(script, args)
        segments = extract_json_segments(output)
        if segments:
            adjusted_segments = [adjust_segment_emission_cost(seg, mode, pkg_volume, weight) for seg in segments]
            all_routes.append({"mode": mode, "segments": adjusted_segments})

    # Calculate 4 hybrid options
    optimization_weights = {
        "best": {"cost": 1, "time": 1, "emission": 1},
        "economic": {"cost": 3, "time": 1, "emission": 1},
        "fastest": {"cost": 1, "time": 3, "emission": 1},
        "emissionless": {"cost": 1, "time": 1, "emission": 3},
    }

    results = {}
    for key, weights in optimization_weights.items():
        best_score = float('inf')
        best_route = []
        for route in all_routes:
            score, _ = calculate_score(route["segments"], weights)
            if score < best_score:
                best_score = score
                best_route = route["segments"]
        results[key] = best_route

    print("\nOptimal Hybrid Routes (aggregated from base models):\n")
    print(json.dumps(results, indent=2))




    #Groups shipments heading to nearby destinations to fill vehicles fully, cutting wasted space and redundant trips. 
    from geopy.distance import geodesic
from geopy.geocoders import Nominatim

def get_coordinates(location):
    geolocator = Nominatim(user_agent="logistics_aggregator")
    location_obj = geolocator.geocode(location)
    if location_obj:
        return (location_obj.latitude, location_obj.longitude)
    else:
        return None

# Check for nearby second destination
response = input("\nIs there any additional destination to group? (yes/no): ").lower()

if response == "yes":
    second_dest = input("Enter second destination: ")
    coord_src = get_coordinates(source)
    coord_dest1 = get_coordinates(destination)
    coord_dest2 = get_coordinates(second_dest)

    if coord_src and coord_dest1 and coord_dest2:
        dist1 = geodesic(coord_src, coord_dest1).km
        dist2 = geodesic(coord_src, coord_dest2).km
        dist_between = geodesic(coord_dest1, coord_dest2).km

        # Check if the second destination lies reasonably along the way (within 25% of main route length or <75km)
        if abs(dist2 - dist1) <= 0.25 * dist1 or dist_between <= 75:
            print("✅ Yes, the package will be dropped off along the way.")
        else:
            print("❌ Sorry, this package must be sent separately.")
    else:
        print("⚠️ Could not determine coordinates for one or more locations. Please check spellings.")
