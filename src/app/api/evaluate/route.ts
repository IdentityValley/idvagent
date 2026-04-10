import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { getSystemPrompt } from "@/lib/systemPrompt";
import { saveToLeaderboard } from "@/lib/leaderboard";
import { Assessment } from "@/lib/types";

export const maxDuration = 300;

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

async function runEvaluation(
  companyName: string,
  companyUrl?: string
): Promise<{ fullText: string; assessment: Assessment }> {
  const systemPrompt = getSystemPrompt();

  const userMessage = [
    `Organisation to evaluate: **${companyName.trim()}**`,
    companyUrl?.trim() ? `Primary URL: ${companyUrl.trim()}` : "",
    "",
    "Please conduct a complete DRG Assessment v0.9 following all steps in order:",
    "1. Source discovery",
    "2. Dimension-by-dimension analysis (DRG#1–#7), applying all scoring notes explicitly",
    "3. Self-verification gate",
    "4. Assessment summary table",
    "5. Narrative summary (3–5 sentences)",
    "6. Priority recommendations (for any dimension scoring 0 or 1)",
    "7. Confidence & verification guidance (for any dimension below 100%)",
    "8. Required JSON code block (```json ... ```)",
  ]
    .filter(Boolean)
    .join("\n");

  const messages: Anthropic.MessageParam[] = [
    { role: "user", content: userMessage },
  ];

  let fullText = "";
  let iterations = 0;
  const maxIterations = 25;

  while (iterations < maxIterations) {
    iterations++;

    // Try with web search beta tool; gracefully handle if unavailable
    let response: Anthropic.Message;
    try {
      response = await (client as Anthropic).messages.create(
        {
          model: "claude-sonnet-4-6",
          max_tokens: 16000,
          system: systemPrompt,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          tools: [{ type: "web_search_20250305", name: "web_search" } as any],
          messages,
        },
        { headers: { "anthropic-beta": "web-search-2025-03-05" } }
      );
    } catch (toolErr: unknown) {
      // If web search tool is not available, fall back to plain call
      const errMsg =
        toolErr instanceof Error ? toolErr.message : String(toolErr);
      if (
        errMsg.includes("tool") ||
        errMsg.includes("beta") ||
        errMsg.includes("invalid")
      ) {
        response = await client.messages.create({
          model: "claude-sonnet-4-6",
          max_tokens: 16000,
          system: systemPrompt,
          messages,
        });
      } else {
        throw toolErr;
      }
    }

    for (const block of response.content) {
      if (block.type === "text") {
        fullText += block.text;
      }
    }

    if (response.stop_reason === "end_turn") break;

    if (response.stop_reason === "tool_use") {
      messages.push({ role: "assistant", content: response.content });

      const toolResults: Anthropic.ToolResultBlockParam[] = response.content
        .filter(
          (block): block is Anthropic.ToolUseBlock => block.type === "tool_use"
        )
        .map((block) => ({
          type: "tool_result" as const,
          tool_use_id: block.id,
          content:
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (block as any).output ??
            "Search completed. Please proceed with the assessment using publicly available knowledge.",
        }));

      messages.push({ role: "user", content: toolResults });
    }
  }

  // Extract the JSON block
  const jsonMatch = fullText.match(/```json\n([\s\S]*?)\n```/);
  if (!jsonMatch) {
    throw new Error(
      "Assessment completed but no structured JSON block was found in the output. " +
        "The narrative is available but scores cannot be displayed."
    );
  }

  let assessment: Assessment;
  try {
    assessment = JSON.parse(jsonMatch[1]) as Assessment;
  } catch {
    throw new Error(
      "Assessment JSON was found but could not be parsed. Raw output included."
    );
  }

  return { fullText, assessment };
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const companyName: string = body.companyName ?? "";
    const companyUrl: string = body.companyUrl ?? "";

    if (!companyName.trim()) {
      return NextResponse.json(
        { error: "Company name is required." },
        { status: 400 }
      );
    }

    const { fullText, assessment } = await runEvaluation(
      companyName,
      companyUrl || undefined
    );

    const entry = saveToLeaderboard(assessment, fullText);

    return NextResponse.json({
      success: true,
      assessment,
      narrative: fullText,
      leaderboard_id: entry.id,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Evaluation failed.";
    console.error("[evaluate]", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
