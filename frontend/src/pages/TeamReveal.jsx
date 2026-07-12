import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";

export default function TeamReveal() {
  const [teams, setTeams] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    api.getTeams().then(setTeams);
  }, []);

  function renameTeam(teamId, name) {
    setTeams((prev) => prev.map((t) => (t.id === teamId ? { ...t, name } : t)));
    api.updateTeam(teamId, { name });
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "2rem",
        gap: "2.5rem",
      }}
    >
      <h1 style={{ fontSize: "clamp(2rem, 5vw, 3.2rem)" }}>Meet Your Teams! ⚔️</h1>
      <div
        style={{
          display: "flex",
          gap: "2rem",
          flexWrap: "wrap",
          justifyContent: "center",
          width: "100%",
          maxWidth: "1100px",
        }}
      >
        {teams.map((team) => (
          <div
            key={team.id}
            className="card"
            style={{
              flex: "1 1 400px",
              padding: "2rem",
              borderTop: `8px solid ${team.color}`,
            }}
          >
            <input
              value={team.name}
              onChange={(e) => renameTeam(team.id, e.target.value)}
              style={{
                fontSize: "2rem",
                fontWeight: 700,
                fontFamily: "'Baloo 2', sans-serif",
                color: team.color,
                marginBottom: "1.2rem",
                background: "transparent",
                border: "none",
                borderBottom: "2px dashed rgba(255,255,255,0.3)",
                padding: "0.2rem 0",
                width: "100%",
                textAlign: "center",
              }}
            />
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: "0.6rem" }}>
              {team.members.map((m) => (
                <li key={m.id} style={{ fontSize: "1.4rem", fontWeight: 600 }}>
                  {m.name}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: "1rem" }}>
        <button className="party-btn secondary" onClick={() => navigate("/")}>
          ← Back
        </button>
        <button className="party-btn" onClick={() => navigate("/rules")}>
          Next: Rules →
        </button>
      </div>
    </div>
  );
}
