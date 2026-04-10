"use client";

import { DimensionScore } from "@/lib/types";

interface Props {
  dimension: DimensionScore;
}

const DIMENSION_ICONS: Record<string, string> = {
  "DRG#1": "🌐",
  "DRG#2": "🔒",
  "DRG#3": "🛡️",
  "DRG#4": "🤝",
  "DRG#5": "🤖",
  "DRG#6": "📢",
  "DRG#7": "🌱",
};

function confidenceConfig(pct: number) {
  if (pct === 100) return { color: "bg-emerald-100 text-emerald-700", label: "Confirmed" };
  if (pct >= 75) return { color: "bg-blue-100 text-blue-700", label: "High" };
  if (pct >= 50) return { color: "bg-amber-100 text-amber-700", label: "Moderate" };
  return { color: "bg-red-100 text-red-700", label: "Low" };
}

function scoreColor(score: number, max: number) {
  const pct = score / max;
  if (pct >= 0.67) return "bg-emerald-500";
  if (pct >= 0.34) return "bg-amber-500";
  return "bg-red-500";
}

export default function DimensionCard({ dimension: d }: Props) {
  const conf = confidenceConfig(d.confidence_pct);
  const barColor = scoreColor(d.score, d.max_score);
  const pct = Math.round((d.score / d.max_score) * 100);
  const icon = DIMENSION_ICONS[d.id] ?? "📊";

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xl">{icon}</span>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
              {d.id}
            </p>
            <p className="text-sm font-bold text-slate-800 leading-tight">{d.name}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-2xl font-black text-slate-900">{d.score}</p>
          <p className="text-xs text-slate-400">/ {d.max_score}</p>
        </div>
      </div>

      {/* Score bar */}
      <div className="mb-3">
        <div className="flex justify-between text-xs text-slate-400 mb-1">
          <span>Score</span>
          <span>{pct}%</span>
        </div>
        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-700 ${barColor}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Confidence badge */}
      <div className="mb-3">
        <span
          className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${conf.color}`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              d.confidence_pct === 100
                ? "bg-emerald-500"
                : d.confidence_pct >= 75
                ? "bg-blue-500"
                : d.confidence_pct >= 50
                ? "bg-amber-500"
                : "bg-red-500"
            }`}
          />
          {d.confidence_pct}% {conf.label}
        </span>
        {d.outdated_deduction_applied && (
          <span className="ml-2 inline-flex items-center text-xs font-medium text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full">
            -1 outdated
          </span>
        )}
      </div>

      {/* Evidence summary */}
      <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
        {d.evidence_summary}
      </p>

      {/* Sources */}
      {d.source_urls && d.source_urls.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1">
          {d.source_urls.slice(0, 2).map((url, i) => (
            <a
              key={i}
              href={url.startsWith("http") ? url : `https://${url}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-indigo-500 hover:text-indigo-700 truncate max-w-[120px] underline"
            >
              {url.replace(/^https?:\/\//, "").split("/")[0]}
            </a>
          ))}
          {d.source_urls.length > 2 && (
            <span className="text-xs text-slate-400">
              +{d.source_urls.length - 2} more
            </span>
          )}
        </div>
      )}
    </div>
  );
}
