"use client";

import { useState, useEffect } from "react";
import { LeaderboardEntry, TRUST_BAND_CONFIG } from "@/lib/types";

const DIMENSION_IDS = [
  "DRG#1",
  "DRG#2",
  "DRG#3",
  "DRG#4",
  "DRG#5",
  "DRG#6",
  "DRG#7",
];

const DIM_ICONS: Record<string, string> = {
  "DRG#1": "🌐",
  "DRG#2": "🔒",
  "DRG#3": "🛡️",
  "DRG#4": "🤝",
  "DRG#5": "🤖",
  "DRG#6": "📢",
  "DRG#7": "🌱",
};

interface Props {
  refreshKey?: number;
}

export default function Leaderboard({ refreshKey }: Props) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<"score" | "date" | "band">("score");
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    fetch("/api/leaderboard")
      .then((r) => r.json())
      .then((data) => {
        setEntries(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [refreshKey]);

  const sorted = [...entries].sort((a, b) => {
    if (sortBy === "score")
      return b.assessment.total_score - a.assessment.total_score;
    if (sortBy === "date")
      return (
        new Date(b.evaluated_at).getTime() - new Date(a.evaluated_at).getTime()
      );
    // band order: Exemplary > High > Moderate > Low
    const order = { Exemplary: 4, High: 3, Moderate: 2, Low: 1 };
    return (
      (order[b.assessment.trust_band] ?? 0) -
      (order[a.assessment.trust_band] ?? 0)
    );
  });

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
        <div className="animate-spin h-6 w-6 border-2 border-indigo-500 border-t-transparent rounded-full mx-auto mb-3" />
        <p className="text-sm text-slate-500">Loading leaderboard...</p>
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
        <p className="text-4xl mb-3">🏆</p>
        <p className="text-slate-600 font-medium">No evaluations yet</p>
        <p className="text-sm text-slate-400 mt-1">
          Evaluate your first organisation above to populate the leaderboard.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Controls */}
      <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xl">🏆</span>
          <span className="font-bold text-slate-800">
            Digital Trust Leaderboard
          </span>
          <span className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full font-medium">
            {entries.length} org{entries.length !== 1 ? "s" : ""}
          </span>
        </div>
        <div className="flex gap-2">
          {(["score", "date", "band"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setSortBy(s)}
              className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
                sortBy === s
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-500 hover:bg-slate-200"
              }`}
            >
              {s === "score" ? "By Score" : s === "date" ? "By Date" : "By Band"}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 text-xs text-slate-500 uppercase tracking-wide">
              <th className="text-left px-5 py-3 font-semibold w-12">#</th>
              <th className="text-left px-3 py-3 font-semibold">Organisation</th>
              <th className="text-center px-3 py-3 font-semibold">Score</th>
              <th className="text-center px-3 py-3 font-semibold">Band</th>
              {DIMENSION_IDS.map((id) => (
                <th key={id} className="text-center px-2 py-3 font-semibold" title={id}>
                  {DIM_ICONS[id]}
                </th>
              ))}
              <th className="text-left px-3 py-3 font-semibold">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sorted.map((entry, idx) => {
              const a = entry.assessment;
              const band = TRUST_BAND_CONFIG[a.trust_band];
              const isExpanded = expanded === entry.id;

              return (
                <>
                  <tr
                    key={entry.id}
                    className="hover:bg-slate-50 cursor-pointer transition-colors"
                    onClick={() => setExpanded(isExpanded ? null : entry.id)}
                  >
                    <td className="px-5 py-3 font-bold text-slate-400">
                      {idx + 1}
                    </td>
                    <td className="px-3 py-3">
                      <p className="font-semibold text-slate-800">
                        {a.organisation_name}
                      </p>
                      {a.organisation_url && (
                        <a
                          href={
                            a.organisation_url.startsWith("http")
                              ? a.organisation_url
                              : `https://${a.organisation_url}`
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-indigo-500 hover:underline"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {a.organisation_url
                            .replace(/^https?:\/\//, "")
                            .replace(/\/$/, "")
                            .slice(0, 30)}
                        </a>
                      )}
                    </td>
                    <td className="px-3 py-3 text-center">
                      <span className="font-black text-slate-900 text-base">
                        {a.total_score}
                      </span>
                      <span className="text-slate-400 text-xs">
                        /{a.max_total}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-center">
                      <span
                        className={`text-xs font-bold px-2 py-1 rounded-full border ${band.color} ${band.bg}`}
                      >
                        {a.trust_band}
                      </span>
                    </td>
                    {DIMENSION_IDS.map((id) => {
                      const dim = a.dimensions.find((d) => d.id === id);
                      if (!dim) return <td key={id} className="px-2 py-3 text-center text-slate-300">—</td>;
                      const pct = dim.score / dim.max_score;
                      const color =
                        pct >= 0.67
                          ? "text-emerald-600 bg-emerald-50"
                          : pct >= 0.34
                          ? "text-amber-600 bg-amber-50"
                          : "text-red-600 bg-red-50";
                      return (
                        <td key={id} className="px-2 py-3 text-center">
                          <span
                            className={`text-xs font-bold px-1.5 py-0.5 rounded ${color}`}
                          >
                            {dim.score}/{dim.max_score}
                          </span>
                        </td>
                      );
                    })}
                    <td className="px-3 py-3 text-xs text-slate-400 whitespace-nowrap">
                      {new Date(entry.evaluated_at).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                  </tr>

                  {isExpanded && (
                    <tr key={`${entry.id}-detail`} className="bg-indigo-50">
                      <td colSpan={4 + DIMENSION_IDS.length} className="px-5 py-4">
                        <p className="text-xs font-bold text-slate-500 uppercase mb-2">
                          Assessment Summary
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {a.dimensions.map((d) => (
                            <div key={d.id} className="text-xs text-slate-600">
                              <span className="font-bold text-slate-700">
                                {DIM_ICONS[d.id]} {d.id} {d.name}:
                              </span>{" "}
                              {d.evidence_summary}
                              {" "}
                              <span className={`font-semibold ${
                                d.confidence_pct === 100 ? "text-emerald-600" :
                                d.confidence_pct >= 75 ? "text-blue-600" :
                                d.confidence_pct >= 50 ? "text-amber-600" : "text-red-600"
                              }`}>
                                ({d.confidence_pct}% confidence)
                              </span>
                            </div>
                          ))}
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Legend */}
      <div className="px-5 py-3 border-t border-slate-100 bg-slate-50 flex flex-wrap gap-4">
        {(Object.entries(TRUST_BAND_CONFIG) as [string, typeof TRUST_BAND_CONFIG[keyof typeof TRUST_BAND_CONFIG]][]).map(
          ([band, cfg]) => (
            <span key={band} className="flex items-center gap-1.5 text-xs">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  band === "Low"
                    ? "bg-red-400"
                    : band === "Moderate"
                    ? "bg-amber-400"
                    : band === "High"
                    ? "bg-emerald-400"
                    : "bg-violet-400"
                }`}
              />
              <span className="text-slate-600 font-medium">{cfg.label}</span>
              <span className="text-slate-400">{cfg.range}</span>
            </span>
          )
        )}
      </div>
    </div>
  );
}
