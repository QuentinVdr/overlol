// Scrapes the summoner page of op.gg. Kept dependency-free so it stays unit-testable.
// ponytail: two regexes over the HTML, no parser — swap for their API if the markup moves again.

const REGEX_LADDER_RANK = /Ladder Rank\s*<span[^>]*>([\d,]+)<\/span>/;
const REGEX_RANK =
  /<strong class="text-xl">([^<]+)<\/strong><span[^>]*>([\d,]+)<!--[^>]*-->\s*LP<\/span>/;

const toNumber = (value: string | undefined): number | null =>
  value ? Number.parseInt(value.replaceAll(',', ''), 10) : null;

export type OpggSummoner = {
  /** Ladder position in the region, null when the page does not show one */
  regionRank: number | null;
  /** Tier and division as printed by op.gg, e.g. "Diamond 2", or 'Unranked' */
  rank: string;
  lp: number;
};

export function extractData(html: string): OpggSummoner {
  const rankInfo = REGEX_RANK.exec(html);

  return {
    regionRank: toNumber(REGEX_LADDER_RANK.exec(html)?.[1]),
    rank: rankInfo?.[1].trim() || 'Unranked',
    lp: toNumber(rankInfo?.[2]) ?? 0,
  };
}
