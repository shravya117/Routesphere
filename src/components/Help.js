import React from "react";
import Navbar from "./Navbar";
import "../App.css";

const faq = [
  {
    q: "Why do I see empty routes?",
    a: "Ensure the backend server is running on port 5000 and that your Google Maps quota is available. The Help page now shows diagnostics inside the dashboard too.",
  },
  {
    q: "How often is data refreshed?",
    a: "Every manual fetch hits the live optimizer. Enable auto-refresh inside the dashboard to re-run the scorer every 60 seconds for the active corridor.",
  },
  {
    q: "Can I plug in my carrier feed?",
    a: "Yes. Use the REST interface exposed in server/app.py or push GTFS / AIS feeds via the ingestion endpoint shared during onboarding.",
  },
];

const Help = () => (
  <div className="page-shell">
    <Navbar />
    <section className="page-hero">
      <h1>Help & Documentation</h1>
      <p>
        Your live logistics control room ships with transparent diagnostics, so
        you always know why a recommendation appears.
      </p>
    </section>

    <section className="help-section">
      <article className="info-card">
        <h2>Quick start</h2>
        <ol>
          <li>
            Start the Flask backend with <code>python server/app.py</code>.
          </li>
          <li>
            Run the React client via <code>npm start</code>.
          </li>
          <li>
            Open the dashboard, enter locations + package dimensions, then
            trigger <em>Get Optimized Routes</em>.
          </li>
        </ol>
      </article>
      <article className="info-card">
        <h2>Realtime tips</h2>
        <ul>
          <li>
            Use smaller auto-refresh windows for metro lanes, longer for
            cross-border lanes.
          </li>
          <li>
            Switch the preference pill to compare balanced vs. fastest routes
            instantly.
          </li>
          <li>
            Use the diagnostics drawer when a transport mode returns empty data.
          </li>
        </ul>
      </article>
    </section>

    <section className="faq">
      {faq.map((item, idx) => (
        <article key={idx} className="info-card">
          <h3>{item.q}</h3>
          <p>{item.a}</p>
        </article>
      ))}
    </section>
  </div>
);

export default Help;
