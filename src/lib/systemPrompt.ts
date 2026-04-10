import fs from "fs";
import path from "path";

let cachedPrompt: string | null = null;

export function getSystemPrompt(): string {
  if (cachedPrompt) return cachedPrompt;
  const filePath = path.join(process.cwd(), "DRG_SystemPrompt_FER_v0_9.md");
  cachedPrompt = fs.readFileSync(filePath, "utf-8");
  return cachedPrompt;
}
