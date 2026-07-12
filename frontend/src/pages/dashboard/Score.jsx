import { useEffect, useState } from "react";
import { api } from "../../api";

export default function Score() {
  const [teams, setTeams] = useState([]);
  const [categories, setCategories] = useState([]);

  async function load() {
    const [teamsData, boardData] = await Promise.all([api.getTeams(), api.getBoard()]);
    setTeams(teamsData);
    setCategories(boardData);
  }

  useEffect(() => {
    load();
    const interval = setInterval(load, 3000);
    return () => clearInterval(interval);
  }, []);

  function addBonus(team, delta) {
    const bonus_points = (team.bonus_points || 0) + delta;
    setTeams((prev) => prev.map((t) => (t.id === team.id ? { ...t, bonus_points } : t)));
    api.updateTeam(team.id, { bonus_points });
  }

  const allQuestions = categories.flatMap((c) => c.questions);
  const scores = teams.map((team) => {
    const fromQuestions = allQuestions
      .filter((q) => q.winning_team_id === team.id)
      .reduce((sum, q) => sum + (q.points_awarded ?? 0), 0);
    const total = fromQuestions + (team.bonus_points || 0);
    return { ...team, total };
  });

  const maxScore = Math.max(0, ...scores.map((s) => s.total));
  const isTie = scores.length > 1 && scores.every((s) => s.total === scores[0].total);

  return (
    <div>
      <h1 style={{ fontSize: "2.2rem", marginBottom: "2rem", textAlign: "center" }}>Live Scoreboard 🏆</h1>
      <div style={{ display: "flex", gap: "2rem", flexWrap: "wrap", justifyContent: "center", paddingTop: "1.6rem" }}>
        {scores.map((team) => {
          const isLeading = !isTie && team.total === maxScore && maxScore > 0;
          return (
            <div
              key={team.id}
              className="card"
              style={{
                flex: "1 1 320px",
                padding: "2.5rem 2rem",
                textAlign: "center",
                position: "relative",
                border: isLeading ? `3px solid ${team.color}` : undefined,
                boxShadow: isLeading ? `0 0 40px ${team.color}66` : undefined,
                transform: isLeading ? "scale(1.03)" : undefined,
                transition: "all 0.3s ease",
              }}
            >
              {isLeading && (
                <div style={{ position: "absolute", top: "-1.4rem", left: "50%", transform: "translateX(-50%)", fontSize: "2rem" }}>
                  👑
                </div>
              )}
              <h2 style={{ fontSize: "1.7rem", color: team.color, marginBottom: "0.8rem" }}>
                {team.name}
              </h2>
              <div style={{ fontSize: "4rem", fontWeight: 800, fontFamily: "'Baloo 2', sans-serif" }}>
                {team.total}
              </div>
              <div style={{ opacity: 0.7, fontSize: "1rem", marginTop: "0.3rem" }}>
                points{team.bonus_points ? ` (incl. ${team.bonus_points > 0 ? "+" : ""}${team.bonus_points} bonus)` : ""}
              </div>

              <div style={{ display: "flex", gap: "0.5rem", justifyContent: "center", marginTop: "1.2rem" }}>
                {[-100, 100].map((delta) => (
                  <button
                    key={delta}
                    className="party-btn secondary"
                    style={{ padding: "0.4rem 0.8rem", fontSize: "0.95rem" }}
                    onClick={() => addBonus(team, delta)}
                  >
                    {delta > 0 ? `+${delta}` : delta}
                  </button>
                ))}
              </div>
              <div style={{ opacity: 0.6, fontSize: "0.8rem", marginTop: "0.4rem" }}>bonus points</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
