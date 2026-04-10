"use client";

import { useState } from "react";
import { Assessment, TRUST_BAND_CONFIG } from "@/lib/types";
import DimensionCard from "./DimensionCard";
import DRGRadarChart from "./DRGRadarChart";

interface Props {
  assessment: Assessment;
  narrative: string;
}

function extractSection(text: string, heading: string): string {
  const headingPattern = new RegExp(
    `###?\\s*(?:7\\.\\d+\\s*)?${heading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[\\s\\S]*?\\n([\\s\\S]*?)(?=\\n###?|\\n---|\`\`\`json|$)`,
    "i"
  );
  const match = text.match(headingPattern);
  return match ? match[1].trim() : "";
}

export default function EvaluationResults({ assessment, narrative }: Props) {
  const [showConfidence, setShowConfidence] = useState(false);
  const [showFullNarrative, setShowFullNarrative] = useState(false);

  const band = TRUST_BAND_CONFIG[assessment.trust_band];
  const scorePct = Math.round((assessment.total_score / assessment.max_total) * 100);

  const narrativeSection = extractSection(narrative, "Narrative Summary");
  const recommendationsSection = extractSection(narrative, "Priority Recommendations");
  const confidenceSection = extractSection(narrative, "Confidence.*?Verification Guidance");

  const displayNarrative = narrativeSection || narrative.slice(0, 800);

  const bandBorderColor = {
    Low: "border-red-400",
    Moderate: "border-amber-400",
    High: "border-emerald-400",
    Exemplary: "border-violet-400",
  }[assessment.trust_band];

  const bandRingColor = {
    Low: "ring-red-200",
    Moderate: "ring-amber-200",
    High: "ring-emerald-200",
    Exemplary: "ring-violet-200",
  }[assessment.trust_band];

  return (
    <div className="space-y-6">
      {/* Score banner */}
      <div
        className={`rounded-2xl border-2 ${bandBorderColor} ${band.bg} p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4`}
      >
        <div>
          <h2 className="text-2xl font-black text-slate-900">
            {assessment.organisation_name}
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            {assessment.organisation_url || "No URL provided"} &middot; Assessed{" "}
            {assessment.assessment_date} &middot; {assessment.framework_version}
          </p>
        </div>
        <div
          className={`flex-shrink-0 text-center rounded-xl ring-4 ${bandRingColor} bg-white px-6 py-3`}
        >
          <p className="text-5xl font-black text-slate-900">
            {assessment.total_score}
            <span className="text-2xl text-slate-400">/{assessment.max_total}</span>
          </p>
          <span
            className={`inline-block mt-1 text-sm font-bold px-3 py-0.5 rounded-full ${band.color} ${band.bg} border`}
          >
            {band.label}
          </span>
          <p className="text-xs text-slate-400 mt-1">{band.range}</p>
        </div>
      </div>

      {/* Overall progress bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
        <div className="flex justify-between text-sm font-medium text-slate-600 mb-2">
          <span>Overall Digital Trust Score</span>
          <span>{scorePct}%</span>
        </div>
        <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-1000 ${
              assessment.trust_band === "Low"
                ? "bg-red-500"
                : assessment.trust_band === "Moderate"
                ? "bg-amber-500"
                : assessment.trust_band === "High"
                ? "bg-emerald-500"
                : "bg-violet-500"
            }`}
            style={{ width: `${scorePct}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-slate-400 mt-1">
          <span>Low (0–7)</span>
          <span>Moderate (8–14)</span>
          <span>High (15–18)</span>
          <span>Exemplary (19–33)</span>
        </div>
      </div>

      {/* Radar chart + score summary side by side */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <h3 className="text-sm font-bold text-slate-700 mb-3">
            Score Radar — All 7 Dimensions
          </h3>
          <DRGRadarChart dimensions={assessment.dimensions} />
          <p className="text-xs text-slate-400 text-center mt-2">
            Scores normalised to 0–5 scale for comparison
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <h3 className="text-sm font-bold text-slate-700 mb-3">
            Score Breakdown
          </h3>
          <div className="space-y-2">
            {assessment.dimensions.map((d) => {
              const pct = Math.round((d.score / d.max_score) * 100);
              const barColor =
                pct >= 67
                  ? "bg-emerald-500"
                  : pct >= 34
                  ? "bg-amber-500"
                  : "bg-red-500";
              return (
                <div key={d.id}>
                  <div className="flex justify-between text-xs text-slate-600 mb-0.5">
                    <span>
                      <span className="font-semibold text-slate-400">{d.id}</span>{" "}
                      {d.name}
                    </span>
                    <span className="font-bold">
                      {d.score}/{d.max_score}
                    </span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${barColor}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Dimension cards */}
      <div>
        <h3 className="text-lg font-bold text-slate-800 mb-3">
          Dimension-by-Dimension Breakdown
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {assessment.dimensions.map((d) => (
            <DimensionCard key={d.id} dimension={d} />
          ))}
        </div>
      </div>

      {/* Narrative summary */}
      {displayNarrative && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
            <span className="text-base">📝</span> Narrative Summary
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
            {showFullNarrative
              ? displayNarrative
              : displayNarrative.slice(0, 500) +
                (displayNarrative.length > 500 ? "..." : "")}
          </p>
          {displayNarrative.length > 500 && (
            <button
              onClick={() => setShowFullNarrative(!showFullNarrative)}
              className="mt-2 text-xs text-indigo-600 hover:text-indigo-800 font-medium"
            >
              {showFullNarrative ? "Show less" : "Show more"}
            </button>
          )}
        </div>
      )}

      {/* Priority recommendations */}
      {recommendationsSection && (
        <div className="bg-amber-50 rounded-xl border border-amber-200 p-5 shadow-sm">
          <h3 className="text-sm font-bold text-amber-800 mb-3 flex items-center gap-2">
            <span className="text-base">⚠️</span> Priority Recommendations
          </h3>
          <div className="text-sm text-amber-900 leading-relaxed whitespace-pre-wrap">
            {recommendationsSection}
          </div>
        </div>
      )}

      {/* Confidence guidance (collapsible) */}
      {confidenceSection && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <button
            onClick={() => setShowConfidence(!showConfidence)}
            className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-slate-50 transition-colors"
          >
            <span className="text-sm font-bold text-slate-700 flex items-center gap-2">
              <span>🔍</span> Confidence & Verification Guidance
            </span>
            <span className="text-slate-400 text-sm">{showConfidence ? "▲" : "▼"}</span>
          </button>
          {showConfidence && (
            <div className="px-5 pb-5">
              <p className="text-xs text-slate-400 mb-3">
                Dimensions below 100% confidence — what would resolve each uncertainty.
              </p>
              <div className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
                {confidenceSection}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
