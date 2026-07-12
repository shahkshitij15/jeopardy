import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";

export default function TeamReveal() {
  const [teams, setTeams] = useState([]);
  const [newMemberName, setNewMemberName] = useState({});
  const navigate = useNavigate();

  async function load() {
    setTeams(await api.getTeams());
  }

  useEffect(() => {
    load();
  }, []);

  function renameTeam(teamId, name) {
    setTeams((prev) => prev.map((t) => (t.id === teamId ? { ...t, name } : t)));
    api.updateTeam(teamId, { name });
  }

  async function renameMember(memberId, name) {
    setTeams((prev) =>
      prev.map((t) => ({
        ...t,
        members: t.members.map((m) => (m.id === memberId ? { ...m, name } : m)),
      }))
    );
    await api.updateMember(memberId, { name });
  }

  async function addMember(teamId) {
    const name = (newMemberName[teamId] || "").trim();
    if (!name) return;
    await api.addMember(teamId, name);
    setNewMemberName((prev) => ({ ...prev, [teamId]: "" }));
    load();
  }

  async function removeMember(memberId) {
    await api.deleteMember(memberId);
    load();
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
            <div style={{ display: "grid", gap: "0.6rem", marginBottom: "1rem" }}>
              {team.members.map((m) => (
                <div key={m.id} style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                  <input
                    value={m.name}
                    onChange={(e) => renameMember(m.id, e.target.value)}
                    style={{
                      flex: 1,
                      fontSize: "1.1rem",
                      padding: "0.5rem 0.7rem",
                      borderRadius: "8px",
                      border: "1px solid rgba(255,255,255,0.2)",
                      background: "rgba(255,255,255,0.06)",
                      color: "#fff",
                    }}
                  />
                  <button
                    onClick={() => removeMember(m.id)}
                    className="party-btn secondary"
                    style={{ padding: "0.4rem 0.8rem", fontSize: "1rem" }}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", gap: "0.5rem" }}>
              <input
                placeholder="Add member..."
                value={newMemberName[team.id] || ""}
                onChange={(e) => setNewMemberName((prev) => ({ ...prev, [team.id]: e.target.value }))}
                onKeyDown={(e) => e.key === "Enter" && addMember(team.id)}
                style={{
                  flex: 1,
                  fontSize: "1.1rem",
                  padding: "0.5rem 0.7rem",
                  borderRadius: "8px",
                  border: "1px solid rgba(255,255,255,0.2)",
                  background: "rgba(255,255,255,0.06)",
                  color: "#fff",
                }}
              />
              <button onClick={() => addMember(team.id)} className="party-btn secondary" style={{ padding: "0.5rem 1rem", fontSize: "1rem" }}>
                + Add
              </button>
            </div>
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
