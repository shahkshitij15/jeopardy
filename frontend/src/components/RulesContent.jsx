import { useState } from "react";

const RULES = [
  {
    title: "🎉 It's Trivia Night!",
    body: "Pick a category and a point value, answer the question, and score points for your team. Once a tile's been played, it's locked for good.",
  },
  {
    title: "🎂 How Well Do You Know Meghna",
    body: "Questions all about the birthday girl herself.",
  },
  {
    title: "🏠 How Well Do You Know The House",
    body: "Questions about the new place.",
  },
  {
    title: "🎵 Guess the Song",
    body: "A clip plays — name the song. Sing/hum it right too for bonus points.",
  },
  {
    title: "📍 Tripping",
    body: "A photo pops up — guess where it's from.",
  },
  {
    title: "🤫 Dumb Dumb",
    body: "Classic charades — no talking, just act it out.",
  },
  {
    title: "📋 Categories",
    body: "Name as many as you can. Other team can challenge; host judges it live.",
  },
];

export default function RulesContent() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div style={{ display: "grid", gap: "0.5rem" }}>
      {RULES.map((rule, i) => {
        const isOpen = openIndex === i;
        return (
          <div
            key={rule.title}
            className="card"
            style={{ padding: "0.7rem 1.1rem", textAlign: "left" }}
          >
            <button
              onClick={() => setOpenIndex(isOpen ? -1 : i)}
              style={{
                width: "100%",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                background: "transparent",
                border: "none",
                color: "#fff",
                padding: 0,
                textAlign: "left",
              }}
            >
              <h3 style={{ fontSize: "1.05rem" }}>{rule.title}</h3>
              <span style={{ fontSize: "1.1rem", opacity: 0.7 }}>{isOpen ? "▲" : "▼"}</span>
            </button>
            {isOpen && (
              <p style={{ fontSize: "0.92rem", lineHeight: 1.4, opacity: 0.85, marginTop: "0.5rem" }}>
                {rule.body}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
