const BASE = "/api";

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: options.body instanceof FormData ? undefined : { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`${options.method || "GET"} ${path} failed: ${res.status} ${text}`);
  }
  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  getTeams: () => request("/teams"),
  updateTeam: (id, data) => request(`/teams/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  addMember: (teamId, name) =>
    request(`/teams/${teamId}/members`, { method: "POST", body: JSON.stringify({ name, team_id: teamId }) }),
  updateMember: (id, data) => request(`/members/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteMember: (id) => request(`/members/${id}`, { method: "DELETE" }),

  getBoard: () => request("/board"),
  answerQuestion: (id, data) => request(`/questions/${id}/answer`, { method: "PUT", body: JSON.stringify(data) }),
  resetQuestion: (id) => request(`/questions/${id}/reset`, { method: "POST" }),

  getGameState: () => request("/game-state"),
  updateGameState: (data) => request("/game-state", { method: "PUT", body: JSON.stringify(data) }),

  adminUpdateQuestion: (id, data) => request(`/admin/questions/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  adminUpload: (file) => {
    const form = new FormData();
    form.append("file", file);
    return request("/admin/upload", { method: "POST", body: form });
  },
  importQuestions: (file) => {
    const form = new FormData();
    form.append("file", file);
    return request("/admin/questions/import", { method: "POST", body: form });
  },
  resetGame: () => request("/admin/reset", { method: "POST" }),
  resetTeams: () => request("/admin/reset-teams", { method: "POST" }),
};
