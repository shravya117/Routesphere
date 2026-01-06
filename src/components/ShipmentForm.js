import React from "react";
import "../App.css";

const numericFields = ["length", "width", "height", "weight"];

const ShipmentForm = ({
  formData,
  onFieldChange,
  onSubmit,
  loading,
  autoRefresh,
  onToggleAutoRefresh,
  preferenceOptions,
}) => {
  const handleChange = (event) => {
    const { name, value } = event.target;
    const parsedValue = numericFields.includes(name) ? Number(value) : value;
    onFieldChange(name, parsedValue);
  };

  return (
    <form
      className="shipment-form"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <div className="form-grid">
        <label>
          <span>Source</span>
          <input
            type="text"
            name="source"
            placeholder="e.g., Chennai Port"
            value={formData.source}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          <span>Destination</span>
          <input
            type="text"
            name="destination"
            placeholder="e.g., New Delhi"
            value={formData.destination}
            onChange={handleChange}
            required
          />
        </label>
      </div>

      <div className="form-grid">
        <label>
          <span>Length (cm)</span>
          <input
            type="number"
            name="length"
            value={formData.length}
            onChange={handleChange}
            min="1"
          />
        </label>
        <label>
          <span>Width (cm)</span>
          <input
            type="number"
            name="width"
            value={formData.width}
            onChange={handleChange}
            min="1"
          />
        </label>
        <label>
          <span>Height (cm)</span>
          <input
            type="number"
            name="height"
            value={formData.height}
            onChange={handleChange}
            min="1"
          />
        </label>
        <label>
          <span>Weight (kg)</span>
          <input
            type="number"
            name="weight"
            value={formData.weight}
            onChange={handleChange}
            min="1"
          />
        </label>
      </div>

      <label className="select-field">
        <span>Preference</span>
        <select
          name="preference"
          value={formData.preference}
          onChange={handleChange}
        >
          {preferenceOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <div className="form-actions">
        <label className="toggle">
          <input
            type="checkbox"
            checked={autoRefresh}
            onChange={() => onToggleAutoRefresh()}
          />
          <span>Auto-refresh every 60s</span>
        </label>
        <button type="submit" disabled={loading}>
          {loading ? "Fetching live routes…" : "Get Optimized Routes"}
        </button>
      </div>
    </form>
  );
};

export default ShipmentForm;
