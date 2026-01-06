import React, { useEffect, useState } from "react";
import Navbar from "./Navbar";
import "../App.css";
import Loader from "./Loader";
import MapComponent from "./MapComponent";
import ShipmentForm from "./ShipmentForm";
import TransportOptions from "./TransportOptions";

const preferenceOptions = [
  { value: "fastest", label: "Fastest" },
  { value: "economic", label: "Cheapest" },
  { value: "emissionless", label: "Greenest" },
  { value: "best", label: "Balanced" },
];

const deriveSummary = (segments = []) => {
  if (!segments.length) {
    return null;
  }
  return segments.reduce(
    (acc, seg) => ({
      total_cost: acc.total_cost + (seg.cost_inr || 0),
      total_duration: acc.total_duration + (seg.duration_hr || 0),
      total_emissions: acc.total_emissions + (seg.emissions_kg || 0),
      total_distance: acc.total_distance + (seg.distance_km || 0),
      segment_count: acc.segment_count + 1,
    }),
    {
      total_cost: 0,
      total_duration: 0,
      total_emissions: 0,
      total_distance: 0,
      segment_count: 0,
    }
  );
};

function Dashboard() {
  const [formData, setFormData] = useState({
    source: "",
    destination: "",
    length: 60,
    width: 40,
    height: 40,
    weight: 15,
    preference: "best",
  });
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [loading, setLoading] = useState(false);
  const [routesByProfile, setRoutesByProfile] = useState({
    fastest: [],
    economic: [],
    emissionless: [],
    best: [],
  });
  const [routeSegments, setRouteSegments] = useState([]);
  const [summary, setSummary] = useState(null);
  const [profileSummaries, setProfileSummaries] = useState({});
  const [modeSummaries, setModeSummaries] = useState({});
  const [diagnostics, setDiagnostics] = useState({});
  const [lastUpdated, setLastUpdated] = useState(null);
  const [statusMessage, setStatusMessage] = useState("");
  const [showMap, setShowMap] = useState(false);

  const API_BASE_URL =
    process.env.REACT_APP_API_BASE_URL || "http://localhost:5000";

  const onFieldChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const buildParams = () => {
    const params = new URLSearchParams();
    params.set("source", formData.source);
    params.set("destination", formData.destination);
    params.set("length", formData.length);
    params.set("width", formData.width);
    params.set("height", formData.height);
    params.set("weight", formData.weight);
    return params.toString();
  };

  const handleFetchRoutes = async ({ silent = false } = {}) => {
    if (!formData.source || !formData.destination) {
      setStatusMessage("Add a source and destination to fetch live routes.");
      return;
    }

    if (!silent) {
      setLoading(true);
      setStatusMessage("");
    }

    try {
      const response = await fetch(
        `${API_BASE_URL}/get-routes?${buildParams()}`
      );
      if (!response.ok) {
        throw new Error("Route optimizer unavailable. Check backend logs.");
      }
      const data = await response.json();

      const updatedProfiles = {
        fastest: data.fastest || [],
        economic: data.economic || [],
        emissionless: data.emissionless || [],
        best: data.best || [],
      };

      setRoutesByProfile(updatedProfiles);
      setProfileSummaries(
        Object.fromEntries(
          Object.entries(updatedProfiles).map(([key, segments]) => [
            key,
            deriveSummary(segments),
          ])
        )
      );
      setModeSummaries(data.modeSummaries || {});
      setDiagnostics(data.diagnostics || {});
      setLastUpdated(data.generatedAt || new Date().toISOString());
      setShowMap(true);
    } catch (error) {
      setStatusMessage(error.message);
      setRoutesByProfile({
        fastest: [],
        economic: [],
        emissionless: [],
        best: [],
      });
      setProfileSummaries({});
      setModeSummaries({});
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    const selectedRoutes = routesByProfile[formData.preference] || [];
    setRouteSegments(selectedRoutes);
    setSummary(deriveSummary(selectedRoutes));
    if (!selectedRoutes.length) {
      setShowMap(false);
    }
  }, [routesByProfile, formData.preference]);

  useEffect(() => {
    if (!autoRefresh || !formData.source || !formData.destination) {
      return undefined;
    }
    const interval = setInterval(() => {
      handleFetchRoutes({ silent: true });
    }, 60000);
    return () => clearInterval(interval);
  }, [autoRefresh, formData.source, formData.destination, formData.preference]);

  const hasResults = routeSegments.length > 0;

  return (
    <div className="dashboard-shell">
      <Navbar />
      <div className="dashboard-content">
        <header>
          <h1>Realtime Logistics Intelligence</h1>
          <p>
            Compare balanced, fastest, cheapest, and greenest mixes pulled
            directly from the backend you just spun up.
          </p>
        </header>

        <ShipmentForm
          formData={formData}
          onFieldChange={onFieldChange}
          onSubmit={() => handleFetchRoutes()}
          loading={loading}
          autoRefresh={autoRefresh}
          onToggleAutoRefresh={() => setAutoRefresh((prev) => !prev)}
          preferenceOptions={preferenceOptions}
        />

        <TransportOptions
          preferences={preferenceOptions}
          selected={formData.preference}
          onSelect={(value) => onFieldChange("preference", value)}
          summaries={profileSummaries}
          lastUpdated={lastUpdated}
        />

        {statusMessage && <div className="status-banner">{statusMessage}</div>}

        {loading && <Loader />}

        {!loading && summary && hasResults && (
          <section className="summary-card">
            <h2>Route summary</h2>
            <div className="summary-grid">
              <div>
                <span className="summary-label">Cost</span>
                <strong>₹{summary.total_cost.toFixed(2)}</strong>
              </div>
              <div>
                <span className="summary-label">Duration</span>
                <strong>{summary.total_duration.toFixed(1)} hrs</strong>
              </div>
              <div>
                <span className="summary-label">Distance</span>
                <strong>{summary.total_distance.toFixed(1)} km</strong>
              </div>
              <div>
                <span className="summary-label">Emissions</span>
                <strong>{summary.total_emissions.toFixed(2)} kg CO₂</strong>
              </div>
            </div>
            {lastUpdated && (
              <p className="timestamp">
                Last refreshed: {new Date(lastUpdated).toLocaleTimeString()}
              </p>
            )}
          </section>
        )}

        {!loading && !hasResults && (
          <p className="status-banner">
            Enter corridor details and tap “Get Optimized Routes” to see live
            mixes.
          </p>
        )}

        {hasResults && (
          <>
            <button
              className="map-toggle"
              onClick={() => setShowMap((prev) => !prev)}
            >
              {showMap ? "Hide map" : "Visualize on map"}
            </button>
            {showMap && (
              <MapComponent
                source={formData.source}
                destination={formData.destination}
                routeSegments={routeSegments}
              />
            )}
          </>
        )}

        <section className="segment-list">
          {routeSegments.map((seg, idx) => (
            <article key={`${seg.mode}-${idx}`} className="segment-card">
              <div className="segment-header">
                <h3>Segment {idx + 1}</h3>
                <span className="pill">{seg.mode}</span>
              </div>
              <p>
                <strong>From:</strong> {seg.from}
              </p>
              <p>
                <strong>To:</strong> {seg.to}
              </p>
              <p>
                <strong>Distance:</strong> {seg.distance_km?.toFixed(2)} km
              </p>
              <p>
                <strong>Duration:</strong> {seg.duration_hr?.toFixed(2)} hrs
              </p>
              <p>
                <strong>Cost:</strong> ₹{seg.cost_inr?.toFixed(2)}
              </p>
              <p>
                <strong>Emissions:</strong> {seg.emissions_kg?.toFixed(2)} kg
                CO₂
              </p>
              <p>
                <strong>Source Model:</strong> {seg.source_model}
              </p>
            </article>
          ))}
        </section>

        {Object.keys(diagnostics).length > 0 && (
          <section className="diagnostics">
            <h2>Diagnostics</h2>
            <ul>
              {Object.entries(diagnostics).map(([mode, message]) => (
                <li key={mode}>
                  <strong>{mode}:</strong> {message || "ok"}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
