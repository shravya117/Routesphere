import React from "react";
import { useNavigate } from "react-router-dom";
import bgImage from "./image.png";
import "../App.css";

const FrontPage = () => {
  const navigate = useNavigate();

  const handleStart = () => {
    navigate("/dashboard");
  };

  const highlights = [
    {
      title: "Realtime optimizer",
      detail: "Fetch live rail, sea, air, and road segments with every query.",
    },
    {
      title: "Auto-refresh lanes",
      detail: "Pin a corridor and let the scorer rerun every 60 seconds.",
    },
    {
      title: "Sustainability-first",
      detail: "Track emissions per leg and compare against greener candidates.",
    },
  ];

  const stats = [
    { value: "45 s", label: "average refresh" },
    { value: "4 modes", label: "aggregated live" },
    { value: "99.4%", label: "uptime this quarter" },
  ];

  return (
    <div style={styles.container}>
      <nav style={styles.navbar}>
        <div style={styles.brand}>RouteSphere</div>
        <div style={styles.navLinks}>
          <button className="button-35" onClick={() => navigate("/about")}>
            About
          </button>
          <button className="button-35" onClick={() => navigate("/contact")}>
            Contact
          </button>
          <button className="button-35" onClick={() => navigate("/help")}>
            Help
          </button>
          <button className="button-35" onClick={handleStart}>
            Open Dashboard
          </button>
        </div>
      </nav>

      <div style={styles.hero}>
        <h1 className="fade-in" style={styles.title}>
          AI Logistics Planner
        </h1>
        <p className="fade-in-delay" style={styles.subtitle}>
          Optimize speed, cost & sustainability in real-time.
        </p>
        <button className="button-35 fade-in-more-delay" onClick={handleStart}>
          Start Planning
        </button>
        <div style={styles.statsRow}>
          {stats.map((item) => (
            <div key={item.label} style={styles.statCard}>
              <strong>{item.value}</strong>
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      <section style={styles.highlightSection}>
        {highlights.map((feature) => (
          <article key={feature.title} style={styles.highlightCard}>
            <h3>{feature.title}</h3>
            <p>{feature.detail}</p>
          </article>
        ))}
      </section>
    </div>
  );
};

const styles = {
  container: {
    minHeight: "100vh",
    backgroundImage: `url(${bgImage})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    color: "#fff",
    fontFamily: "Segoe UI, sans-serif",
    position: "relative",
  },
  navbar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "1rem 2rem",
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    color: "#fff",
  },
  brand: {
    fontSize: "1.5rem",
    fontWeight: "bold",
  },
  navLinks: {
    display: "flex",
    gap: "1.5rem",
  },
  navLink: {
    color: "#fff",
    textDecoration: "none",
    fontSize: "1rem",
    background: "none",
    border: "none",
    cursor: "pointer",
    padding: 0,
  },
  hero: {
    textAlign: "center",
    paddingTop: "25vh",
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    height: "100%",
  },
  title: {
    fontSize: "3rem",
    marginBottom: "10px",
    textShadow: "2px 2px 4px rgba(0,0,0,0.6)",
  },
  subtitle: {
    fontSize: "1.2rem",
    marginBottom: "30px",
    textShadow: "1px 1px 2px rgba(0,0,0,0.5)",
  },
  statsRow: {
    marginTop: "2rem",
    display: "flex",
    justifyContent: "center",
    gap: "1.5rem",
    flexWrap: "wrap",
  },
  statCard: {
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    padding: "1rem 1.5rem",
    borderRadius: "100px",
    border: "1px solid rgba(148, 163, 184, 0.6)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    minWidth: "130px",
  },
  highlightSection: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "1.5rem",
    padding: "3rem 2rem",
    backgroundColor: "rgba(15, 23, 42, 0.85)",
  },
  highlightCard: {
    backgroundColor: "rgba(15, 23, 42, 0.9)",
    borderRadius: "16px",
    padding: "1.5rem",
    border: "1px solid rgba(148, 163, 184, 0.4)",
  },
};

export default FrontPage;
