import { useEffect, useRef, useState } from "react";
import { api } from "../api";

export default function Admin() {
  const [categories, setCategories] = useState([]);
  const [savingId, setSavingId] = useState(null);
  const [importMsg, setImportMsg] = useState(null);
  const [resetting, setResetting] = useState(false);
  const [resettingTeams, setResettingTeams] = useState(false);
  const importInputRef = useRef(null);

  async function load() {
    setCategories(await api.getBoard());
  }

  useEffect(() => {
    load();
  }, []);

  function updateLocal(questionId, field, value) {
    setCategories((prev) =>
      prev.map((cat) => ({
        ...cat,
        questions: cat.questions.map((q) => (q.id === questionId ? { ...q, [field]: value } : q)),
      }))
    );
  }

  async function save(question) {
    setSavingId(question.id);
    await api.adminUpdateQuestion(question.id, {
      prompt: question.prompt,
      answer: question.answer,
      media_type: question.media_type,
      media_url: question.media_url,
    });
    setSavingId(null);
  }

  async function handleUpload(question, file) {
    const { url } = await api.adminUpload(file);
    updateLocal(question.id, "media_url", url);
    await api.adminUpdateQuestion(question.id, { media_url: url });
  }

  async function handleImportFile(file) {
    setImportMsg("Importing...");
    try {
      const result = await api.importQuestions(file);
      const unmatchedText =
        result.unmatched.length > 0 ? ` (${result.unmatched.length} didn't match: ${result.unmatched.join(", ")})` : "";
      setImportMsg(`Imported ${result.matched} question(s).${unmatchedText}`);
      await load();
    } catch (e) {
      setImportMsg(`Import failed: ${e.message}`);
    }
    if (importInputRef.current) importInputRef.current.value = "";
  }

  function downloadTemplate() {
    const items = categories.flatMap((cat) =>
      [...cat.questions]
        .sort((a, b) => a.points - b.points)
        .map((q) => ({
          category: cat.name,
          points: q.points,
          prompt: q.prompt,
          answer: q.answer,
          media_url: q.media_url || null,
        }))
    );
    const blob = new Blob([JSON.stringify(items, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "trivia-questions.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleReset() {
    if (!window.confirm("Reset the game? This unlocks all tiles, zeroes all scores/bonus points, and resets team colors to default. Team rosters and question content are kept.")) {
      return;
    }
    setResetting(true);
    await api.resetGame();
    setResetting(false);
    await load();
  }

  async function handleResetTeams() {
    if (!window.confirm("Reset teams? This removes every member from both teams so you can re-add players from scratch. Team names, colors, and question content are kept.")) {
      return;
    }
    setResettingTeams(true);
    await api.resetTeams();
    setResettingTeams(false);
  }

  return (
    <div style={{ maxWidth: "1000px" }}>
      <h1 style={{ fontSize: "2rem", marginBottom: "0.3rem" }}>Admin: Question Manager</h1>
      <p style={{ opacity: 0.7, marginBottom: "1.5rem" }}>
        Edit prompts/answers/media directly below, or bulk-import via JSON.
      </p>

      <div className="card" style={{ padding: "1.2rem 1.5rem", marginBottom: "1.2rem" }}>
        <h2 style={{ fontSize: "1.2rem", marginBottom: "0.6rem" }}>📥 Bulk Import Questions (JSON)</h2>
        <p style={{ opacity: 0.75, fontSize: "0.9rem", marginBottom: "0.8rem" }}>
          Upload a JSON array of <code>{"{ category, points, prompt, answer, media_url }"}</code>. Entries are matched
          by category name + points and override existing questions. Re-upload anytime to update.
        </p>
        <div style={{ display: "flex", gap: "0.8rem", alignItems: "center", flexWrap: "wrap" }}>
          <input
            ref={importInputRef}
            type="file"
            accept="application/json"
            onChange={(e) => e.target.files[0] && handleImportFile(e.target.files[0])}
          />
          <button className="party-btn secondary" style={{ padding: "0.5rem 1.2rem", fontSize: "1rem" }} onClick={downloadTemplate}>
            ⬇️ Download current as template
          </button>
        </div>
        {importMsg && <p style={{ marginTop: "0.7rem", fontSize: "0.9rem" }}>{importMsg}</p>}
      </div>

      <div className="card" style={{ padding: "1.2rem 1.5rem", marginBottom: "2rem", border: "1px solid rgba(255,80,80,0.4)" }}>
        <h2 style={{ fontSize: "1.2rem", marginBottom: "0.6rem" }}>⚠️ Danger Zone</h2>
        <p style={{ opacity: 0.75, fontSize: "0.9rem", marginBottom: "0.8rem" }}>
          Unlocks every tile, resets all scores/bonus points to zero, and puts team colors back to default. Team
          rosters and question content are untouched.
        </p>
        <button className="party-btn secondary" style={{ padding: "0.5rem 1.2rem", fontSize: "1rem" }} onClick={handleReset}>
          {resetting ? "Resetting..." : "🔄 Reset Game"}
        </button>

        <p style={{ opacity: 0.75, fontSize: "0.9rem", margin: "1rem 0 0.8rem" }}>
          Removes every member from both teams so you can re-add players from scratch. Team names, colors, and
          question content are untouched.
        </p>
        <button className="party-btn secondary" style={{ padding: "0.5rem 1.2rem", fontSize: "1rem" }} onClick={handleResetTeams}>
          {resettingTeams ? "Resetting..." : "🧑‍🤝‍🧑 Reset Teams"}
        </button>
      </div>

      {categories.map((category) => (
        <div key={category.id} style={{ marginBottom: "2.5rem" }}>
          <h2 style={{ fontSize: "1.4rem", marginBottom: "1rem", color: "#ff8fc7" }}>{category.name}</h2>
          <div style={{ display: "grid", gap: "1rem" }}>
            {[...category.questions]
              .sort((a, b) => a.points - b.points)
              .map((q) => (
                <div key={q.id} className="card" style={{ padding: "1.2rem 1.5rem", textAlign: "left" }}>
                  <div style={{ fontWeight: 700, marginBottom: "0.6rem" }}>{q.points} pts</div>

                  <label style={{ display: "block", fontSize: "0.85rem", opacity: 0.7 }}>Prompt</label>
                  <textarea
                    value={q.prompt}
                    onChange={(e) => updateLocal(q.id, "prompt", e.target.value)}
                    rows={2}
                    style={fieldStyle}
                  />

                  <label style={{ display: "block", fontSize: "0.85rem", opacity: 0.7, marginTop: "0.6rem" }}>
                    Answer (host reference only)
                  </label>
                  <textarea
                    value={q.answer}
                    onChange={(e) => updateLocal(q.id, "answer", e.target.value)}
                    rows={2}
                    style={fieldStyle}
                  />

                  {(category.name === "Guess the Song" || category.name === "Tripping") && (
                    <div style={{ marginTop: "0.6rem" }}>
                      {category.name === "Guess the Song" && (
                        <div style={{ display: "flex", gap: "1.2rem", marginBottom: "0.4rem", fontSize: "0.9rem" }}>
                          <label style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
                            <input
                              type="radio"
                              checked={q.media_type !== "youtube"}
                              onChange={() => updateLocal(q.id, "media_type", "audio")}
                            />
                            Audio file / URL
                          </label>
                          <label style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
                            <input
                              type="radio"
                              checked={q.media_type === "youtube"}
                              onChange={() => updateLocal(q.id, "media_type", "youtube")}
                            />
                            YouTube URL
                          </label>
                        </div>
                      )}
                      <label style={{ display: "block", fontSize: "0.85rem", opacity: 0.7 }}>
                        {category.name === "Tripping"
                          ? "Image file / URL"
                          : q.media_type === "youtube"
                          ? "YouTube URL"
                          : "Audio file / URL"}
                      </label>
                      <div style={{ display: "flex", gap: "0.6rem", alignItems: "center", flexWrap: "wrap" }}>
                        <input
                          value={q.media_url || ""}
                          onChange={(e) => updateLocal(q.id, "media_url", e.target.value)}
                          placeholder={q.media_type === "youtube" ? "https://www.youtube.com/watch?v=..." : "https://... or upload below"}
                          style={{ ...fieldStyle, flex: 1, marginTop: 0 }}
                        />
                        {q.media_type !== "youtube" && (
                          <input
                            type="file"
                            accept={category.name === "Guess the Song" ? "audio/*" : "image/*"}
                            onChange={(e) => e.target.files[0] && handleUpload(q, e.target.files[0])}
                          />
                        )}
                      </div>
                      {q.media_url && category.name === "Tripping" && (
                        <img src={q.media_url} alt="" style={{ maxHeight: "120px", marginTop: "0.6rem", borderRadius: "8px" }} />
                      )}
                      {q.media_url && category.name === "Guess the Song" && q.media_type !== "youtube" && (
                        <audio controls src={q.media_url} style={{ marginTop: "0.6rem", width: "100%" }} />
                      )}
                    </div>
                  )}

                  <button
                    className="party-btn secondary"
                    style={{ marginTop: "0.8rem", padding: "0.5rem 1.2rem", fontSize: "1rem" }}
                    onClick={() => save(q)}
                  >
                    {savingId === q.id ? "Saving..." : "Save"}
                  </button>
                </div>
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}

const fieldStyle = {
  width: "100%",
  marginTop: "0.3rem",
  padding: "0.6rem 0.7rem",
  borderRadius: "8px",
  border: "1px solid rgba(255,255,255,0.2)",
  background: "rgba(255,255,255,0.06)",
  color: "#fff",
  fontFamily: "inherit",
  fontSize: "1rem",
  resize: "vertical",
};
