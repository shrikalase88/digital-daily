import type { Article, Category } from "./types";

export interface SixtySecondSummary {
  whatHappened: string;
  whyItMatters: string;
  keyPoints: string[];
  whatNext: string;
  attribution: string;
  readSeconds: number;
}

const WHY: Record<Category, string> = {
  "Politics & World": "the outcome can shift policy, safety or everyday costs for people named in the report",
  Technology: "it affects what users and builders can buy, ship or must patch next",
  "Finance & Corporate": "the numbers can move markets, jobs or household money decisions",
  Sports: "it changes the table, series or selection picture fans follow next",
};
const NEXT: Record<Category, string> = {
  "Politics & World": "official statements, reactions from those affected, and any policy or court follow-up",
  Technology: "rollout dates, pricing or availability, security patches, and rival responses",
  "Finance & Corporate": "market reaction, company guidance, and regulator or analyst follow-up",
  Sports: "team news, the next fixture, and the updated table or series score",
};

export function splitSentences(text: string): string[] {
  return (text || "").replace(/\s+/g, " ").trim()
    .split(/(?<=[.!?])\s+(?=[A-Z0-9"“])/)
    .map((s) => s.trim()).filter((s) => s.length > 12);
}

export function extractEntities(text: string, max = 4): string[] {
  const found = text.match(/\b(?:[A-Z][a-zA-Z0-9&.'-]+)(?:\s+(?:of|the|and|for)\s+[A-Z][a-zA-Z0-9&.'-]+|\s+[A-Z][a-zA-Z0-9&.'-]+)*/g) || [];
  const stop = new Set(["The","A","An","It","This","That","In","On","At","For","With","After","Before","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"]);
  const out: string[] = [];
  for (const e of found) {
    const clean = e.trim();
    if (clean.length < 3 || stop.has(clean) || out.includes(clean)) continue;
    out.push(clean);
    if (out.length >= max) break;
  }
  return out;
}
export function extractFigures(text: string, max = 3): string[] {
  const found = text.match(/(?:[$₹€£]\s?[\d,]+(?:\.\d+)?(?:\s?(?:billion|million|crore|lakh|trillion))?|\b\d+(?:\.\d+)?\s?%|\b\d{1,3}(?:,\d{3})+(?:\.\d+)?\b|\b\d+\s?(?:runs?|wickets?|goals?|points?|seats?|people|deaths?|injured)\b)/gi) || [];
  return [...new Set(found.map((f) => f.trim()))].slice(0, max);
}
export function extractQuote(text: string): string | null {
  const m = text.match(/[“"]([^“”"]{20,160})[”"]/);
  return m ? m[1].trim() : null;
}

/** Story-specific summary from feed entities/figures/quotes only; labelled auto-generated. */
export function buildSixtySecondSummary(a: Article): SixtySecondSummary {
  const sentences = splitSentences(a.description || "");
  const title = a.title.trim().replace(/\s+/g, " ");
  const text = `${title}. ${a.description || ""}`;
  const entities = extractEntities(text).filter((e) => e.toLowerCase() !== a.source.toLowerCase());
  const figures = extractFigures(text);
  const quote = extractQuote(a.description || "");
  const whatHappened = sentences.length
    ? sentences.slice(0, 2).join(" ")
    : `${a.source} reports: ${title}. The publisher feed provided the headline without a summary snippet.`;
  const who = entities.length ? entities.slice(0, 3).join(", ") : a.source;
  const fig = figures.length ? ` Key figures in the report: ${figures.join(", ")}.` : "";
  const whyItMatters = `This ${a.category} story centres on ${who} — ${WHY[a.category]}.${fig}`;
  const points: string[] = [];
  for (const s of sentences.slice(2, 5)) points.push(s);
  if (quote) points.unshift(`Quoted in the feed: “${quote}”`);
  if (figures.length && !points.join(" ").includes(figures[0])) points.push(`Figures reported: ${figures.join(", ")}.`);
  if (!points.length) {
    points.push(`Reported by ${a.source} in ${a.category}${entities.length ? `, involving ${entities.join(", ")}` : ""}.`);
    points.push(sentences.length
      ? "The feed snippet is short — the original article carries the full detail."
      : "Only the headline was supplied in the feed, so no further points can be summarised without inventing detail.");
  }
  const keyPoints = points.slice(0, 3);
  const whatNext = `Watch for ${NEXT[a.category]}${entities[0] ? ` involving ${entities[0]}` : ""}.`;
  const words = `${whatHappened} ${whyItMatters} ${keyPoints.join(" ")} ${whatNext}`.split(/\s+/).filter(Boolean).length;
  return {
    whatHappened, whyItMatters, keyPoints, whatNext,
    attribution: `Auto-generated 60-second summary from the ${a.source} publisher feed (headline and snippet only — not the full article, and no facts added).`,
    readSeconds: Math.min(60, Math.max(15, Math.round((words / 200) * 60))),
  };
}
