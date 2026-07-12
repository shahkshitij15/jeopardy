import { useEffect, useState } from "react";
import { api } from "../../api";

export default function Teams() {
  const [teams, setTeams] = useState([]);
  const [newMemberName, setNewMemberName] = useState({});

  async function load() {
    setTeams(await api.getTeams());
  }

  useEffect(() => {
    load();
  }, []);

  async function renameTeam(teamId, name) {
    setTeams((prev) => prev.map((t) => (t.id === teamId ? { ...t, name } : t)));
    await api.updateTeam(teamId, { name });
  }

  async function recolorTeam(teamId, color) {
    setTeams((prev) => prev.map((t) => (t.id === teamId ? { ...t, color } : t)));
    await api.updateTeam(teamId, { color });
  }

  async function addMember(teamId) {
    const name = (newMemberName[teamId] || "").trim();
    if (!name) return;
    await api.addMember(teamId, name);
    setNewMemberName((prev) => ({ ...prev, [teamId]: "" }));
    load();
  }

  async function renameMember(memberId, name) {
    await api.updateMember(memberId, { name });
    load();
  }

  async function moveMember(memberId, teamId) {
    await api.updateMember(memberId, { team_id: Number(teamId) });
    load();
  }

  async function removeMember(memberId) {
    await api.deleteMember(memberId);
    load();
  }

  return (
    <div>
      <h1 style={{ fontSize: "2.2rem", marginBottom: "2rem" }}>Teams 👥</h1>
      <div style={{ display: "flex", gap: "2rem", flexWrap: "wrap" }}>
        {teams.map((team) => (
          <div
            key={team.id}
            className="card"
            style={{ flex: "1 1 400px", padding: "1.8rem", borderTop: `8px solid ${team.color}` }}
          >
            <div style={{ display: "flex", gap: "0.8rem", alignItems: "center", marginBottom: "1.2rem" }}>
              <input
                value={team.name}
                onChange={(e) => renameTeam(team.id, e.target.value)}
                style={{
                  fontSize: "1.5rem",
                  fontWeight: 700,
                  fontFamily: "'Baloo 2', sans-serif",
                  background: "transparent",
                  border: "none",
                  borderBottom: "2px dashed rgba(255,255,255,0.3)",
                  color: team.color,
                  padding: "0.2rem 0",
                  flex: 1,
                }}
              />
              <input
                type="color"
                value={team.color}
                onChange={(e) => recolorTeam(team.id, e.target.value)}
                style={{ width: "44px", height: "44px", border: "none", borderRadius: "10px", background: "none" }}
              />
            </div>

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
                  <select
                    value={team.id}
                    onChange={(e) => moveMember(m.id, e.target.value)}
                    style={{
                      padding: "0.5rem",
                      borderRadius: "8px",
                      border: "1px solid rgba(255,255,255,0.2)",
                      background: "rgba(255,255,255,0.06)",
                      color: "#fff",
                    }}
                  >
                    {teams.map((t) => (
                      <option key={t.id} value={t.id} style={{ color: "#000" }}>
                        {t.name}
                      </option>
                    ))}
                  </select>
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
    </div>
  );
}
