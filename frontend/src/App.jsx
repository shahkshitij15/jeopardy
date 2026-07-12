import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Landing from "./pages/Landing";
import TeamReveal from "./pages/TeamReveal";
import Rules from "./pages/Rules";
import Prize from "./pages/Prize";
import Toss from "./pages/Toss";
import Dashboard from "./pages/Dashboard";
import Board from "./pages/dashboard/Board";
import Score from "./pages/dashboard/Score";
import Teams from "./pages/dashboard/Teams";
import RulesTab from "./pages/dashboard/RulesTab";
import Admin from "./pages/Admin";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/teams" element={<TeamReveal />} />
        <Route path="/rules" element={<Rules />} />
        <Route path="/prize" element={<Prize />} />
        <Route path="/toss" element={<Toss />} />
        <Route path="/dashboard" element={<Dashboard />}>
          <Route index element={<Navigate to="board" replace />} />
          <Route path="board" element={<Board />} />
          <Route path="score" element={<Score />} />
          <Route path="teams" element={<Teams />} />
          <Route path="rules" element={<RulesTab />} />
          <Route path="admin" element={<Admin />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
