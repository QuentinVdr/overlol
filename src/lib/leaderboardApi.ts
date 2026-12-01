'use server';

import { TPlayerLeaderboard } from '@/types/PlayerLeaderboard';
import { TRiotAccount } from '@/types/RiotAccountType';
import { logger } from '@/utils/logger';
import { unstable_cache } from 'next/cache';
import { kcPlayersAccountList } from './KcPlayerList';
import { extractData } from './opggParser';

const log = logger.child('leaderboard-service');

async function fetchAccountInfo(
  riotAccount: TRiotAccount,
): Promise<Omit<TPlayerLeaderboard, 'playerName'>> {
  const region = riotAccount.region ?? 'euw';
  const url = `https://op.gg/lol/summoners/${region}/${encodeURIComponent(
    riotAccount.riotPseudo,
  )}-${encodeURIComponent(riotAccount.tagLine)}`;

  const response = await fetch(url, {
    signal: AbortSignal.timeout(5000),
    cache: 'no-store',
    headers: { Accept: 'text/html', 'Accept-Encoding': 'gzip, deflate' },
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }

  return extractData(await response.text());
}

/**
 * Fetches the op.gg page of every KC player.
 * ponytail: one account per player, as listed in KcPlayerList — add a best-of pick if smurfs land there.
 */
async function fetchKcLeaderboard(): Promise<TPlayerLeaderboard[]> {
  log.info('Fetching and processing KC leaderboard data');

  const players = await Promise.all(
    Object.entries(kcPlayersAccountList).map(async ([playerName, [account]]) => {
      try {
        return { playerName, ...(await fetchAccountInfo(account)) };
      } catch (error) {
        log.error(`No valid account data found for ${playerName}`, error);
        return null;
      }
    }),
  );

  return players
    .filter((player): player is TPlayerLeaderboard => player !== null)
    .sort((a, b) => (a.regionRank ?? Infinity) - (b.regionRank ?? Infinity));
}

/**
 * Cached version of KC leaderboard fetching: one op.gg hit per player per 15 minutes.
 */
const getCachedKcLeaderboard = unstable_cache(fetchKcLeaderboard, ['kc-leaderboard'], {
  revalidate: 900, // 15 minutes cache
  tags: ['lol-leaderboard'],
});

/**
 * Server-side function to fetch KC leaderboard data, sorted by region rank.
 * @returns {Promise<TPlayerLeaderboard[]>} A promise with the leaderboard data.
 */
export async function getKcLeaderboard(): Promise<TPlayerLeaderboard[]> {
  try {
    return await getCachedKcLeaderboard();
  } catch (error) {
    log.error('Failed to fetch KC leaderboard:', error);
    return [];
  }
}
