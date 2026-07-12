import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";

export default function Toss() {
  const navigate = useNavigate();
  const [teams, setTeams] = useState([]);
  const [audioFailed, setAudioFailed] = useState(false);

  useEffect(() => {
    api.getTeams().then(setTeams);
  }, []);

  async function pickFirstTeam(teamId) {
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
        <h3 style={{ fontSize: "1.2rem", marginBottom: "0.5rem" }}>🕵️ Blind Karaoke</h3>
        <p style={{ fontSize: "1.05rem", lineHeight: 1.5, opacity: 0.9 }}>
          A song plays. First person to recognize it and start singing wins the toss — their team goes first!
        </p>
      </div>

      {!audioFailed ? (
        <audio
          controls
          src="/audio/toss-song.mp3"
          onError={() => setAudioFailed(true)}
          style={{ width: "min(500px, 90vw)" }}
        />
      ) : (
        <p style={{ opacity: 0.6, fontSize: "0.95rem" }}>
          (Add a song to frontend/public/audio/toss-song.mp3 to play it here)
        </p>
      )}

      <div style={{ marginTop: "1rem" }}>
        <p style={{ opacity: 0.75, marginBottom: "1rem", fontSize: "1.05rem" }}>Who won the toss?</p>
        <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", justifyContent: "center" }}>
          {teams.map((team) => (
            <button
              key={team.id}
              className="party-btn"
              style={{ background: team.color, color: "#fff" }}
              onClick={() => pickFirstTeam(team.id)}
            >
              {team.name} goes first!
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
