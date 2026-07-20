import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";

export default function Toss() {
  const navigate = useNavigate();
  const [teams, setTeams] = useState([]);

  useEffect(() => {
    api.getTeams().then(setTeams);
  }, []);

  async function pickWinner(teamId) {
    await api.updateGameState({ current_turn_team_id: teamId });
    navigate("/dashboard/board");
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        padding: "2rem",
        gap: "2rem",
      }}
    >
      <h1 style={{ fontSize: "clamp(2rem, 5vw, 3.2rem)" }}>Toss Time! 🎤</h1>

      <div className="card" style={{ padding: "1.5rem 2rem", maxWidth: "600px" }}>
        <h3 style={{ fontSize: "1.2rem", marginBottom: "0.5rem" }}>📱 Guess the Followers</h3>
        <p style={{ fontSize: "1.05rem", lineHeight: 1.5, opacity: 0.9 }}>
          Without looking at your phone — how many followers does Meghna have? Closest guess goes first!
        </p>
      </div>

      <div style={{ marginTop: "1rem" }}>
        <p style={{ opacity: 0.75, marginBottom: "1rem", fontSize: "1.05rem" }}>Who guessed closest?</p>
        <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", justifyContent: "center" }}>
          {teams.map((team) => (
            <button
              key={team.id}
              className="party-btn"
              style={{ background: team.color, color: "#fff" }}
              onClick={() => pickWinner(team.id)}
            >
              {team.name} was closest!
            </button>
          ))}
        </div>
      </div>

      <button className="party-btn secondary" onClick={() => navigate("/prize")}>
        ← Back
      </button>
    </div>
  );
}
