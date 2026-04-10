"use client";

import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { DimensionScore } from "@/lib/types";

interface Props {
  dimensions: DimensionScore[];
}

const SHORT_LABELS: Record<string, string> = {
  "DRG#1": "Literacy",
  "DRG#2": "Cybersec.",
  "DRG#3": "Privacy",
  "DRG#4": "Data Fair.",
  "DRG#5": "Algorithms",
  "DRG#6": "Transparency",
  "DRG#7": "SDG Align.",
};

export default function DRGRadarChart({ dimensions }: Props) {
  const data = dimensions.map((d) => ({
    subject: SHORT_LABELS[d.id] ?? d.id,
    score: parseFloat(((d.score / d.max_score) * 5).toFixed(2)),
    fullMark: 5,
    raw: `${d.score}/${d.max_score}`,
  }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <RadarChart cx="50%" cy="50%" outerRadius="75%" data={data}>
        <PolarGrid stroke="#e2e8f0" />
        <PolarAngleAxis
          dataKey="subject"
          tick={{ fontSize: 12, fill: "#475569", fontWeight: 500 }}
        />
        <PolarRadiusAxis
          angle={30}
          domain={[0, 5]}
          tick={{ fontSize: 10, fill: "#94a3b8" }}
          tickCount={6}
        />
        <Radar
          name="Score"
          dataKey="score"
          stroke="#6366f1"
          fill="#6366f1"
          fillOpacity={0.25}
          strokeWidth={2}
        />
        <Tooltip
          formatter={(value: number, _name: string, props) => [
            `${props.payload.raw} (${((value / 5) * 100).toFixed(0)}%)`,
            "Score",
          ]}
          contentStyle={{
            background: "#1e293b",
            border: "none",
            borderRadius: 8,
            color: "#f1f5f9",
            fontSize: 13,
          }}
        />
      </RadarChart>
    </ResponsiveContainer>
  );
}
