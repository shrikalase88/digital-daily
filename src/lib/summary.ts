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
  "Politics & World": "It can affect policy, safety and everyday costs beyond the headline.",
  Technology: "It signals where products, platforms, AI and digital security are heading — and what may change for users and builders next.",
  "Finance & Corporate": "It can move markets, jobs and household money decisions.",
  Sports: "It shapes the season narrative fans will be following next.",
};

const NEXT: Record<Category, string> = {
  "Politics & World": "Watch for official statements, reactions from those affected, and any policy or court follow-up in the publisher's updates.",
  Technology: "Watch for rollout details, pricing or availability, security patches, and how rival platforms respond.",
  "Finance & Corporate": "Watch market reaction, company guidance, and regulator or analyst follow-up.",
  Sports: "Watch team news, the next fixture, and how this result changes the table or series.",
};

export function splitSentences(text: string): string[] {
  return (text || "")
    .replace(/\s+/g, " ")
    .trim()
    .split(/(?<=[.!?])\s+(?=[A-Z0-9"“])/)
    .map((s) => s.trim())
    .filter((s) => s.length > 12);
}

/**
 * Structured 60-second summary built only from publisher feed content
 * (headline + feed snippet + source/category/time metadata).
 * No facts are added beyond the feed; generic context lines are labelled
 * by category, not presented as reported facts.
 */
export function buildSixtySecondSummary(a: Article): SixtySecondSummary {
  const sentences = splitSentences(a.description || "");
  const title = a.title.trim().replace(/\s+/g, " ");

  const whatHappened = sentences.length
    ? sentences.slice(0, 2).join(" ")
    : `${a.source} reports: ${title}. The publisher feed provided the headline without a summary snippet.`;

  const rest = sentences.slice(2, 5);
  const keyPoints = rest.length
    ? rest
    : [
        `Reported by ${a.source} in ${a.category}.`,
        sentences.length
          ? "The feed snippet is short — the original article carries the full detail."
          : "Only the headline was supplied in the feed, so no further points can be summarised without inventing detail.",
      ];

  const words = `${whatHappened} ${WHY[a.category]} ${keyPoints.join(" ")} ${NEXT[a.category]}`
    .split(/\s+/)
    .filter(Boolean).length;
  const readSeconds = Math.min(60, Math.max(15, Math.round((words / 200) * 60)));

  return {
    whatHappened,
    whyItMatters: WHY[a.category],
    keyPoints,
    whatNext: NEXT[a.category],
    attribution: `60-second summary built from the ${a.source} publisher feed (headline and snippet). Digital Daily does not reproduce the full article.`,
    readSeconds,
  };
}
