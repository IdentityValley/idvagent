import fs from "fs";
import path from "path";
import { LeaderboardEntry, Assessment } from "./types";

const LEADERBOARD_PATH = path.join(process.cwd(), "data", "leaderboard.json");

export function getLeaderboard(): LeaderboardEntry[] {
  try {
    const raw = fs.readFileSync(LEADERBOARD_PATH, "utf-8");
    return JSON.parse(raw) as LeaderboardEntry[];
  } catch {
    return [];
  }
}

export function saveToLeaderboard(
  assessment: Assessment,
  narrative: string
): LeaderboardEntry {
  const entries = getLeaderboard();

  const entry: LeaderboardEntry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    assessment,
    narrative,
    evaluated_at: new Date().toISOString(),
  };

  // Replace existing entry for same organisation, otherwise append
  const existingIdx = entries.findIndex(
    (e) =>
      e.assessment.organisation_name.toLowerCase() ===
      assessment.organisation_name.toLowerCase()
  );

  if (existingIdx >= 0) {
    entries[existingIdx] = entry;
  } else {
    entries.push(entry);
  }

  fs.writeFileSync(LEADERBOARD_PATH, JSON.stringify(entries, null, 2), "utf-8");
  return entry;
}
