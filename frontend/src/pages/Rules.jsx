import { useNavigate } from "react-router-dom";
import RulesContent from "../components/RulesContent";

export default function Rules() {
  const navigate = useNavigate();

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "2.5rem 1.5rem",
        gap: "2rem",
      }}
    >
      <h1 style={{ fontSize: "clamp(2rem, 5vw, 3rem)" }}>How To Play 📜</h1>
      <div style={{ width: "100%", maxWidth: "800px" }}>
        <RulesContent />
      </div>
      <div style={{ display: "flex", gap: "1rem" }}>
        <button className="party-btn secondary" onClick={() => navigate("/teams")}>
          ← Back
        </button>
        <button className="party-btn" onClick={() => navigate("/prize")}>
          Next →
        </button>
      </div>
    </div>
  );
}
