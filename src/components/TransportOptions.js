import React from "react";
import "../App.css";

const preferenceCopy = {
  fastest: "Prioritize transit speed across modes and pay a premium if needed.",
  economic: "Favor lowest combined spend while respecting load factors.",
  emissionless: "Find greener substitutes, even if they take a little longer.",
  best: "Balanced blend considering cost, duration, and emissions equally.",
};

const TransportOptions = ({
  preferences,
  selected,
  onSelect,
  summaries,
  lastUpdated,
}) => (
  <section className="transport-options">
    <header>
      <h2>Preference modes</h2>
      {lastUpdated && (
        <span className="timestamp">
          Live at {new Date(lastUpdated).toLocaleTimeString()}
        </span>
      )}
    </header>
    <div className="transport-grid">
      {preferences.map((option) => {
        const summary = summaries?.[option.value];
        return (
          <button
            key={option.value}
            type="button"
            className={`transport-card ${
              selected === option.value ? "active" : ""
            }`}
            onClick={() => onSelect(option.value)}
          >
            <div className="transport-card-header">
              <span>{option.label}</span>
              <strong>
                {summary ? `₹${summary.total_cost.toFixed(0)}` : "—"}
              </strong>
            </div>
            <p>{preferenceCopy[option.value]}</p>
            {summary && (
              <ul>
                <li>{summary.total_duration.toFixed(1)} hrs</li>
                <li>{summary.total_distance.toFixed(1)} km</li>
                <li>{summary.total_emissions.toFixed(1)} kg CO₂</li>
              </ul>
            )}
          </button>
        );
      })}
    </div>
  </section>
);

export default TransportOptions;
