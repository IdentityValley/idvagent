import { NextResponse } from "next/server";
import { getLeaderboard } from "@/lib/leaderboard";

export async function GET() {
  try {
    const entries = getLeaderboard();
    const sorted = [...entries].sort(
      (a, b) => b.assessment.total_score - a.assessment.total_score
    );
    return NextResponse.json(sorted);
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to load leaderboard.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
