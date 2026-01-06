import React from "react";
import Navbar from "./Navbar";
import "../App.css";

const milestones = [
  {
    year: "2023",
    title: "Prototype shipping brain",
    detail:
      "Began aggregating routes across rail, road, sea, and air with a shared scoring model.",
  },
  {
    year: "2024",
    title: "Live telemetry",
    detail:
      "Hooked into carrier APIs and started streaming utilization + emission estimates in real time.",
  },
  {
    year: "2025",
    title: "RouteSphere",
    detail: "Launched the unified planning workspace you are exploring now.",
  },
];

const About = () => (
  <div className="page-shell">
    <Navbar />
    <section className="page-hero">
      <h1>About RouteSphere</h1>
      <p>
        RouteSphere pairs live carrier data with optimization science so
        planners can balance cost, speed, and emissions without juggling
        spreadsheets.
      </p>
      <div className="hero-metrics">
        <div>
          <span>250+</span>
          <small> cities tracked live </small>
        </div>
        <div>
          <span>8.2%</span>
          <small> avg. cost avoided</small>
        </div>
        <div>
          <span>72 kt</span>
          <small> emissions saved</small>
        </div>
      </div>
    </section>

    <section className="card-grid">
      <article className="info-card">
        <h2>Mission</h2>
        <p>
          We believe every shipment deserves a live, multimodal control room.
          RouteSphere ingests carrier ETAs, weather anomalies, and equipment
          load so planners can decide with context instead of guesswork.
        </p>
      </article>
      <article className="info-card">
        <h2>How it works</h2>
        <p>
          The engine continuously evaluates thousands of micro-routes, sampling
          the best combinations across air, sea, rail, and road. Every
          recommendation you see in the dashboard is recalculated on demand.
        </p>
      </article>
      <article className="info-card">
        <h2>What teams gain</h2>
        <ul>
          <li>Unified cost, time, and emission scoring</li>
          <li>Live utilization from vehicles and containers</li>
          <li>Instant map overlays and carrier diagnostics</li>
        </ul>
      </article>
    </section>

    <section className="timeline">
      {milestones.map(({ year, title, detail }) => (
        <div key={year} className="timeline-item">
          <div className="timeline-year">{year}</div>
          <div>
            <h3>{title}</h3>
            <p>{detail}</p>
          </div>
        </div>
      ))}
    </section>
  </div>
);

export default About;
