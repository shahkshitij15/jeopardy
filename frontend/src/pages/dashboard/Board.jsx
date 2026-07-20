import { useEffect, useRef, useState } from "react";
import { api } from "../../api";
import { burstConfetti } from "../../components/Confetti.js";

const POINT_VALUES = [100, 200, 300, 400, 500];
const USED_NEUTRAL = "#3a3a45";
const QUESTION_SECONDS = 45;

function QuestionTimer({ resetKey, totalSeconds }) {
  const [seconds, setSeconds] = useState(totalSeconds);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef(null);

  useEffect(() => {
    clearInterval(intervalRef.current);
    setRunning(false);
    setSeconds(totalSeconds);
  }, [resetKey, totalSeconds]);

  useEffect(() => {
    if (!running) return undefined;
    intervalRef.current = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          clearInterval(intervalRef.current);
          setRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [running]);

  function restart() {
    setSeconds(totalSeconds);
    setRunning(true);
  }

  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.8rem", margin: "0.8rem 0" }}>
      <span
        style={{
          fontFamily: "'Baloo 2', sans-serif",
          fontWeight: 800,
          fontSize: "2rem",
          color: seconds <= 10 && seconds > 0 ? "#ff5da2" : "#fff",
          minWidth: "3.5ch",
        }}
      >
        ⏱️ {seconds}s
      </span>
      <button className="party-btn secondary" style={{ padding: "0.35rem 0.9rem", fontSize: "0.9rem" }} onClick={() => setRunning(true)} disabled={running || seconds === 0}>
        ▶️ Start
      </button>
      <button className="party-btn secondary" style={{ padding: "0.35rem 0.9rem", fontSize: "0.9rem" }} onClick={() => setRunning(false)} disabled={!running}>
        ⏸️ Stop
      </button>
      <button className="party-btn secondary" style={{ padding: "0.35rem 0.9rem", fontSize: "0.9rem" }} onClick={restart}>
        🔄 Restart
      </button>
    </div>
  );
}

export default function Board() {
  const [categories, setCategories] = useState([]);
  const [teams, setTeams] = useState([]);
  const [gameState, setGameState] = useState(null);
  const [activeQuestion, setActiveQuestion] = useState(null);
  const [showAnswer, setShowAnswer] = useState(false);

  async function load() {
    const [board, teamsData, state] = await Promise.all([
      api.getBoard(),
      api.getTeams(),
      api.getGameState(),
    ]);
    setCategories(board);
    setTeams(teamsData);
    setGameState(state);
  }

  useEffect(() => {
    load();
  }, []);

  function openQuestion(category, question) {
    setActiveQuestion({ ...question, categoryName: category.name });
    setShowAnswer(question.status === "used");
  }

  async function unlockQuestion() {
    await api.resetQuestion(activeQuestion.id);
    closeModal();
    load();
  }

  function closeModal() {
    setActiveQuestion(null);
  }

  function addBonus(team, delta) {
    const bonus_points = (team.bonus_points || 0) + delta;
    setTeams((prev) => prev.map((t) => (t.id === team.id ? { ...t, bonus_points } : t)));
    api.updateTeam(team.id, { bonus_points });
  }

  function toggleTurn() {
    if (teams.length < 2) return;
    const current = gameState?.current_turn_team_id;
    const nextTeamForTurn = teams.find((t) => t.id !== current) || teams[0];
    api.updateGameState({ current_turn_team_id: nextTeamForTurn.id }).then(() =>
      setGameState((prev) => ({ ...prev, current_turn_team_id: nextTeamForTurn.id }))
    );
  }

  function setUpNext(teamId) {
    api.updateGameState({ current_turn_team_id: teamId }).then(() =>
      setGameState((prev) => ({ ...prev, current_turn_team_id: teamId }))
    );
  }

  async function award(teamId) {
    await api.answerQuestion(activeQuestion.id, { winning_team_id: teamId, points_awarded: activeQuestion.points });
    burstConfetti();
    toggleTurn();
    closeModal();
    load();
  }

  async function noOneGotIt() {
    await api.answerQuestion(activeQuestion.id, { winning_team_id: null });
    toggleTurn();
    closeModal();
    load();
  }

  const currentTeam = teams.find((t) => t.id === gameState?.current_turn_team_id);

  const allQuestions = categories.flatMap((c) => c.questions);
  const scores = teams.map((team) => {
    const fromQuestions = allQuestions
      .filter((q) => q.winning_team_id === team.id)
      .reduce((sum, q) => sum + (q.points_awarded ?? 0), 0);
    return { ...team, total: fromQuestions + (team.bonus_points || 0) };
  });
  const maxScore = Math.max(0, ...scores.map((s) => s.total));
  const isTie = scores.length > 1 && scores.every((s) => s.total === scores[0].total);

  function hexToRgba(hex, alpha) {
    const clean = hex.replace("#", "");
    const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
    const bigint = parseInt(full, 16);
    const r = (bigint >> 16) & 255;
    const g = (bigint >> 8) & 255;
    const b = bigint & 255;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function tileColor(question) {
    if (question.status !== "used") return null;
    if (question.winning_team_id) {
      const team = teams.find((t) => t.id === question.winning_team_id);
      return team?.color || USED_NEUTRAL;
    }
    return USED_NEUTRAL;
  }

  return (
    <div
      style={{
        margin: "-2rem",
        padding: "2rem",
        minHeight: "100%",
        background: currentTeam
          ? `radial-gradient(circle at 50% 0%, ${hexToRgba(currentTeam.color, 0.28)}, transparent 65%)`
          : undefined,
        transition: "background 0.6s ease",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
        <h1 style={{ fontSize: "2.2rem" }}>Trivia Time 🎯</h1>
        <div className="card" style={{ padding: "0.6rem 1.2rem", display: "flex", alignItems: "center", gap: "0.9rem" }}>
          <span style={{ fontSize: "1.1rem", fontWeight: 700 }}>
            Up next: {currentTeam && <span style={{ color: currentTeam.color }}>{currentTeam.name}</span>}
          </span>
          <div style={{ display: "flex", gap: "0.4rem" }}>
            {teams.map((team) => (
              <button
                key={team.id}
                onClick={() => setUpNext(team.id)}
                title={`Set ${team.name} as up next`}
                style={{
                  border: team.id === currentTeam?.id ? `2px solid ${team.color}` : "1px solid rgba(255,255,255,0.25)",
                  background: team.id === currentTeam?.id ? hexToRgba(team.color, 0.25) : "transparent",
                  color: "#fff",
                  borderRadius: "999px",
                  padding: "0.3rem 0.8rem",
                  fontSize: "0.85rem",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {team.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ display: "flex", gap: "0.7rem", marginBottom: "1.2rem", flexWrap: "wrap", justifyContent: "center" }}>
        {scores.map((team) => {
          const isLeading = !isTie && team.total === maxScore && maxScore > 0;
          return (
          <div
            key={team.id}
            className="card"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.6rem",
              padding: "0.6rem 1.2rem",
              fontSize: "1.1rem",
              border: isLeading ? `2px solid ${team.color}` : undefined,
            }}
          >
            {isLeading && <span>👑</span>}
            <span style={{ fontWeight: 700, color: team.color }}>{team.name}</span>
            <span style={{ fontWeight: 800, fontFamily: "'Baloo 2', sans-serif", fontSize: "1.3rem" }}>
              {team.total}
            </span>
            <button
              className="party-btn secondary"
              style={{ padding: "0.15rem 0.5rem", fontSize: "0.8rem" }}
              onClick={() => addBonus(team, -100)}
            >
              -100
            </button>
            <button
              className="party-btn secondary"
              style={{ padding: "0.15rem 0.5rem", fontSize: "0.8rem" }}
              onClick={() => addBonus(team, 100)}
            >
              +100
            </button>
          </div>
          );
        })}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${categories.length || 6}, 1fr)`,
          gap: "0.7rem",
        }}
      >
        {categories.map((category) => (
          <div
            key={category.id}
            className="card"
            style={{
              padding: "0.8rem 0.5rem",
              textAlign: "center",
              fontFamily: "'Baloo 2', sans-serif",
              fontWeight: 700,
              fontSize: "1.05rem",
              minHeight: "4.5rem",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "linear-gradient(135deg, rgba(75,21,133,0.6), rgba(255,46,147,0.35))",
            }}
          >
            {category.name}
          </div>
        ))}

        {POINT_VALUES.map((points) =>
          categories.map((category) => {
            const question = category.questions.find((q) => q.points === points);
            if (!question) return <div key={`${category.id}-${points}`} />;
            const color = tileColor(question);
            const isUsed = question.status === "used";
            return (
              <button
                key={question.id}
                onClick={() => openQuestion(category, question)}
                title={isUsed ? "Click to review / change winner" : undefined}
                style={{
                  aspectRatio: "3 / 2",
                  border: "none",
                  borderRadius: "14px",
                  fontFamily: "'Baloo 2', sans-serif",
                  fontWeight: 800,
                  fontSize: "1.8rem",
                  color: isUsed ? "rgba(255,255,255,0.75)" : "#1a0e2e",
                  background: isUsed ? color : "linear-gradient(135deg, #ffd23f, #33e0c8)",
                  cursor: "pointer",
                  transition: "transform 0.12s ease",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.04)")}
                onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
              >
                {isUsed ? "✓" : points}
              </button>
            );
          })
        )}
      </div>

      {activeQuestion && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.75)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 50,
            padding: "2rem",
          }}
        >
          <div
            className="card"
            style={{
              width: "min(900px, 100%)",
              maxHeight: "90vh",
              overflowY: "auto",
              padding: "3rem",
              textAlign: "center",
              background: "linear-gradient(160deg, #4b1585, #2a0a4a)",
            }}
          >
            <div style={{ fontSize: "1.3rem", opacity: 0.8, marginBottom: "0.5rem", fontWeight: 700 }}>
              {activeQuestion.categoryName} — {activeQuestion.points} pts
            </div>

            <QuestionTimer resetKey={activeQuestion.id} totalSeconds={QUESTION_SECONDS} />

            {activeQuestion.status === "used" && (
              <div
                className="card"
                style={{
                  display: "inline-block",
                  padding: "0.5rem 1.2rem",
                  fontSize: "1.05rem",
                  fontWeight: 700,
                  marginBottom: "0.5rem",
                  background: "rgba(255,255,255,0.1)",
                }}
              >
                {activeQuestion.winning_team_id
                  ? `✅ Won by ${teams.find((t) => t.id === activeQuestion.winning_team_id)?.name} (${activeQuestion.points_awarded} pts)`
                  : "😬 No one got this one"}
              </div>
            )}

            <div
              style={{
                fontSize: "clamp(1.6rem, 3.5vw, 2.4rem)",
                fontFamily: "'Baloo 2', sans-serif",
                fontWeight: 700,
                margin: "1.5rem 0",
              }}
            >
              {activeQuestion.prompt}
            </div>

            {activeQuestion.media_type === "audio" && activeQuestion.media_url && (
              <audio controls src={activeQuestion.media_url} style={{ width: "100%", margin: "1rem 0" }} />
            )}
            {activeQuestion.media_type === "youtube" && activeQuestion.media_url && (
              <a
                href={activeQuestion.media_url}
                target="_blank"
                rel="noopener noreferrer"
                className="party-btn secondary"
                style={{ display: "inline-block", margin: "1rem 0", textDecoration: "none" }}
              >
                ▶️ Open song on YouTube
              </a>
            )}
            {activeQuestion.media_type === "image" && activeQuestion.media_url && (
              <img
                src={activeQuestion.media_url}
                alt="clue"
                style={{ maxWidth: "100%", maxHeight: "40vh", borderRadius: "14px", margin: "1rem 0" }}
              />
            )}

            <div style={{ margin: "1.5rem 0" }}>
              {!showAnswer ? (
                <button className="party-btn secondary" onClick={() => setShowAnswer(true)}>
                  👀 Host: Reveal Answer
                </button>
              ) : (
                <div
                  className="card"
                  style={{ padding: "1rem 1.5rem", fontSize: "1.3rem", background: "rgba(255,255,255,0.12)" }}
                >
                  ✅ {activeQuestion.answer}
                </div>
              )}
            </div>

            <div style={{ fontSize: "0.95rem", opacity: 0.7, marginTop: "1.5rem" }}>
              {activeQuestion.status === "used" ? "Change winner:" : "Award points to:"}
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem", justifyContent: "center", marginTop: "0.6rem" }}>
              {teams.map((team) => (
                <button
                  key={team.id}
                  className="party-btn"
                  style={{ background: team.color, color: "#fff" }}
                  onClick={() => award(team.id)}
                >
                  {team.name} scores!
                </button>
              ))}
              <button className="party-btn secondary" onClick={noOneGotIt}>
                😬 No one got it
              </button>
            </div>

            <div style={{ marginTop: "1.5rem", display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
              {activeQuestion.status === "used" && (
                <button className="party-btn secondary" onClick={unlockQuestion}>
                  🔓 Unlock (make pickable again)
                </button>
              )}
              <button className="party-btn secondary" onClick={closeModal}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
