import React from "react";
import Navbar from "./Navbar";
import "../App.css";

const Contact = () => (
  <div className="page-shell">
    <Navbar />
    <section className="page-hero">
      <h1>Contact & Support</h1>
      <p>
        Need a custom carrier connector or want to push telemetry from your TMS?
        Our realtime engagement team sits across logistics, data science, and
        ops.
      </p>
    </section>

    <section className="contact-grid">
      <article className="info-card">
        <h2>Talk to sales</h2>
        <p>
          Email <a href="mailto:hello@routesphere.ai">hello@routesphere.ai</a>{" "}
          for enterprise trials, data-sharing agreements, or co-innovation
          programs.
        </p>
      </article>
      <article className="info-card">
        <h2>Support center</h2>
        <p>
          Drop urgent issues on{" "}
          <a href="mailto:support@routesphere.ai">support@routesphere.ai</a>.
          Average first response time: 24 minutes.
        </p>
      </article>
      <article className="info-card">
        <h2>Office hours</h2>
        <p>
          Weekly live clinics every Thursday 15:00 IST covering API
          walkthroughs, carrier onboarding, and dashboard automation tips.
        </p>
      </article>
    </section>

    <section className="contact-grid">
      <article className="info-card">
        <h2>Signal status</h2>
        <ul>
          <li>Realtime ingestion uptime: 99.4%</li>
          <li>Average scorer latency: 310 ms</li>
          <li>Map telemetry refresh: ~45 s</li>
        </ul>
      </article>
      <article className="info-card">
        <h2>Integration checklist</h2>
        <ul>
          <li>Carrier credentials (rail, sea, air, road)</li>
          <li>Preferred notification channel (Slack, Teams, Email)</li>
          <li>API base URL allowlisted for your network</li>
        </ul>
      </article>
    </section>
  </div>
);

export default Contact;
