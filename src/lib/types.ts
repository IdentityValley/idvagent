export interface DimensionScore {
  id: string;
  name: string;
  selected_answer: string;
  score: number;
  max_score: number;
  confidence_pct: number;
  confidence_label: string;
  scoring_note_applied: boolean;
  scoring_note_conclusion: string | null;
  evidence_summary: string;
  source_urls: string[];
  outdated_deduction_applied: boolean;
}

export interface Assessment {
  organisation_name: string;
  organisation_url: string;
  assessment_date: string;
  framework_version: string;
  dimensions: DimensionScore[];
  total_score: number;
  max_total: number;
  trust_band: "Low" | "Moderate" | "High" | "Exemplary";
}

export interface LeaderboardEntry {
  id: string;
  assessment: Assessment;
  narrative: string;
  evaluated_at: string;
}

export type TrustBand = "Low" | "Moderate" | "High" | "Exemplary";

export const TRUST_BAND_CONFIG: Record<
  TrustBand,
  { label: string; color: string; bg: string; range: string }
> = {
  Low: {
    label: "Low Trust",
    color: "text-red-600",
    bg: "bg-red-50 border-red-200",
    range: "0–7 pts",
  },
  Moderate: {
    label: "Moderate Trust",
    color: "text-amber-600",
    bg: "bg-amber-50 border-amber-200",
    range: "8–14 pts",
  },
  High: {
    label: "High Trust",
    color: "text-emerald-600",
    bg: "bg-emerald-50 border-emerald-200",
    range: "15–18 pts",
  },
  Exemplary: {
    label: "Exemplary Trust",
    color: "text-violet-600",
    bg: "bg-violet-50 border-violet-200",
    range: "19–33 pts",
  },
};

export const DIMENSION_SHORT_NAMES: Record<string, string> = {
  "DRG#1": "Digital Literacy",
  "DRG#2": "Cybersecurity",
  "DRG#3": "Privacy",
  "DRG#4": "Data Fairness",
  "DRG#5": "Algorithms",
  "DRG#6": "Transparency",
  "DRG#7": "SDG Alignment",
};
