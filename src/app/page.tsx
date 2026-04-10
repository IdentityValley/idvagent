"use client";

import { useState, useEffect, useRef } from "react";
import { Assessment } from "@/lib/types";
import EvaluationResults from "@/components/EvaluationResults";
import Leaderboard from "@/components/Leaderboard";

const LOADING_MESSAGES = [
  "Discovering public sources...",
  "Researching website and policies...",
  "Checking cybersecurity certifications...",
  "Reviewing privacy governance...",
  "Analysing AI ethics oversight...",
  "Examining SDG alignment...",
  "Scoring all 7 dimensions...",
  "Running self-verification gate...",
  "Generating structured assessment...",
  "Finalising trust score...",
];

interface EvalResult {
  assessment: Assessment;
  narrative: string;
}

export default function HomePage() {
  const [companyName, setCompanyName] = useState("");
  const [companyUrl, setCompanyUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState(LOADING_MESSAGES[0]);
  const [result, setResult] = useState<EvalResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [leaderboardKey, setLeaderboardKey] = useState(0);

  const resultsRef = useRef<HTMLDivElement>(null);
  const loadingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (loading) {
      let i = 0;
      loadingIntervalRef.current = setInterval(() => {
        i = (i + 1) % LOADING_MESSAGES.length;
        setLoadingMsg(LOADING_MESSAGES[i]);
      }, 4000);
    } else {
      if (loadingIntervalRef.current) {
        clearInterval(loadingIntervalRef.current);
        loadingIntervalRef.current = null;
      }
    }
    return () => {
      if (loadingIntervalRef.current) clearInterval(loadingIntervalRef.current);
    };
  }, [loading]);

  async function handleEvaluate(e: React.FormEvent) {
    e.preventDefault();
    if (!companyName.trim()) return;

    setLoading(true);
    setResult(null);
    setError(null);
    setLoadingMsg(LOADING_MESSAGES[0]);

    try {
      const res = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ companyName: companyName.trim(), companyUrl: companyUrl.trim() }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Evaluation failed. Please try again.");
      }

      setResult({ assessment: data.assessment, narrative: data.narrative });
      setLeaderboardKey((k) => k + 1);

      // Scroll to results
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "An unexpected error occurred.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-black text-sm">
              DRG
            </div>
            <div>
              <h1 className="font-black text-slate-900 text-lg leading-none">
                Digital Trust Evaluator
              </h1>
              <p className="text-xs text-slate-400">DRG Assessment Framework v0.9</p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400">
            <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
            Powered by Claude
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12">
        {/* Hero section */}
        <section className="text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-indigo-100 text-indigo-700 text-xs font-semibold px-3 py-1.5 rounded-full mb-4">
            <span>🔍</span> Evidence-based · 7 publicly observable dimensions
          </div>
          <h2 className="text-4xl sm:text-5xl font-black text-slate-900 mb-4 leading-tight">
            How trustworthy is any organisation&apos;s digital practice?
          </h2>
          <p className="text-slate-500 text-lg leading-relaxed">
            Enter a company name and Claude will research publicly available sources to score it
            across Digital Literacy, Cybersecurity, Privacy, Data Fairness, AI Ethics,
            Transparency, and SDG Alignment.
          </p>
        </section>

        {/* Evaluation form */}
        <section className="max-w-2xl mx-auto">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-6 sm:p-8">
            <form onSubmit={handleEvaluate} className="space-y-4">
              <div>
                <label
                  htmlFor="company"
                  className="block text-sm font-bold text-slate-700 mb-1.5"
                >
                  Organisation Name <span className="text-red-400">*</span>
                </label>
                <input
                  id="company"
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. Spotify, Deutsche Bahn, Zalando..."
                  disabled={loading}
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:opacity-50 disabled:bg-slate-50 transition"
                />
              </div>

              <div>
                <label
                  htmlFor="url"
                  className="block text-sm font-bold text-slate-700 mb-1.5"
                >
                  Website URL{" "}
                  <span className="text-xs font-normal text-slate-400">(optional)</span>
                </label>
                <input
                  id="url"
                  type="url"
                  value={companyUrl}
                  onChange={(e) => setCompanyUrl(e.target.value)}
                  placeholder="https://www.example.com"
                  disabled={loading}
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:opacity-50 disabled:bg-slate-50 transition"
                />
              </div>

              <button
                type="submit"
                disabled={loading || !companyName.trim()}
                className="w-full py-3.5 px-6 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2 text-base"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Evaluating...
                  </>
                ) : (
                  <>
                    <span>⚡</span> Evaluate Organisation
                  </>
                )}
              </button>
            </form>

            {/* How it works */}
            <div className="mt-6 pt-5 border-t border-slate-100 grid grid-cols-3 gap-4">
              {[
                { icon: "🌐", step: "1", text: "Claude researches public sources" },
                { icon: "📊", step: "2", text: "Scores 7 DRG dimensions" },
                { icon: "🏆", step: "3", text: "Results added to leaderboard" },
              ].map(({ icon, step, text }) => (
                <div key={step} className="text-center">
                  <div className="text-2xl mb-1">{icon}</div>
                  <p className="text-xs text-slate-500 font-medium">{text}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Loading state */}
          {loading && (
            <div className="mt-6 bg-indigo-50 rounded-2xl border border-indigo-200 p-6 text-center animate-pulse-slow">
              <div className="flex items-center justify-center gap-3 mb-3">
                <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                <span className="text-sm font-semibold text-indigo-700">
                  {loadingMsg}
                </span>
              </div>
              <p className="text-xs text-indigo-400">
                This may take 1–3 minutes. Claude is researching{" "}
                <strong>{companyName}</strong> across multiple public sources.
              </p>
              <div className="mt-4 flex justify-center gap-1">
                {LOADING_MESSAGES.map((_, i) => (
                  <div
                    key={i}
                    className="w-1.5 h-1.5 rounded-full"
                    style={{
                      backgroundColor:
                        LOADING_MESSAGES.indexOf(loadingMsg) === i
                          ? "#6366f1"
                          : "#c7d2fe",
                      transition: "background-color 0.5s",
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="mt-4 bg-red-50 border border-red-200 rounded-xl p-4">
              <p className="text-sm font-semibold text-red-700 mb-1">
                Evaluation failed
              </p>
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}
        </section>

        {/* Results */}
        {result && (
          <section ref={resultsRef} className="scroll-mt-24">
            <div className="flex items-center gap-3 mb-5">
              <div className="flex-1 h-px bg-slate-200" />
              <span className="text-sm font-bold text-slate-500 uppercase tracking-widest">
                Assessment Results
              </span>
              <div className="flex-1 h-px bg-slate-200" />
            </div>
            <EvaluationResults
              assessment={result.assessment}
              narrative={result.narrative}
            />
          </section>
        )}

        {/* Leaderboard */}
        <section id="leaderboard" className="scroll-mt-24">
          <div className="flex items-center gap-3 mb-5">
            <div className="flex-1 h-px bg-slate-200" />
            <span className="text-sm font-bold text-slate-500 uppercase tracking-widest">
              Leaderboard
            </span>
            <div className="flex-1 h-px bg-slate-200" />
          </div>
          <Leaderboard refreshKey={leaderboardKey} />
        </section>

        {/* Framework info */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
          <h3 className="font-bold text-slate-800 mb-4">
            About the DRG Assessment Framework
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-4">
            {[
              { id: "DRG#1", icon: "🌐", name: "Digital Literacy", max: 4 },
              { id: "DRG#2", icon: "🔒", name: "Cybersecurity", max: 5 },
              { id: "DRG#3", icon: "🛡️", name: "Privacy", max: 5 },
              { id: "DRG#4", icon: "🤝", name: "Data Fairness", max: 5 },
              { id: "DRG#5", icon: "🤖", name: "Algorithms", max: 5 },
              { id: "DRG#6", icon: "📢", name: "Transparency", max: 5 },
              { id: "DRG#7", icon: "🌱", name: "SDG Alignment", max: 4 },
            ].map((d) => (
              <div key={d.id} className="text-center">
                <div className="text-2xl mb-1">{d.icon}</div>
                <p className="text-xs font-bold text-slate-600">{d.id}</p>
                <p className="text-xs text-slate-500">{d.name}</p>
                <p className="text-xs text-slate-400 mt-0.5">max {d.max} pts</p>
              </div>
            ))}
          </div>
          <div className="mt-5 pt-4 border-t border-slate-100 text-xs text-slate-400 flex flex-wrap gap-4">
            <span>Total max: 33 points</span>
            <span>·</span>
            <span>
              Low: 0–7 · Moderate: 8–14 · High: 15–18 · Exemplary: 19–33
            </span>
            <span>·</span>
            <span>All evidence publicly observable, no org. cooperation required</span>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="mt-10 border-t border-slate-200 bg-white py-6 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
          <span>
            DRG Assessment Framework v0.9 · Digital Rights Governance
          </span>
          <span>Evidence-based · Publicly observable data only · Powered by Claude</span>
        </div>
      </footer>
    </div>
  );
}
