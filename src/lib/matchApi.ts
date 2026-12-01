'use server';

import { MatchApiError } from '@/types/MatchApiError';
import { TParticipant } from '@/types/MatchParticipantType';
import { logger } from '@/utils/logger';
import { getLatestChampions } from './championApi';

const log = logger.child('match-service');

type RiotFetchOptions = {
  /** What is being fetched, used in logs and error messages */
  what: string;
  /** Message for a 404 from Riot */
  notFound: string;
  revalidate: number;
  tags: string[];
};

async function riotFetch<T>(url: string, options: RiotFetchOptions): Promise<T> {
  const riotApiKey = process.env.NEXT_RIOT_API_KEY;

  if (!riotApiKey?.trim()) {
    log.error('Riot API key is not set in environment variables');
    throw new MatchApiError('Server configuration error', 500);
  }

  let response: Response;
  try {
    response = await fetch(url, {
      headers: { accept: 'application/json', 'X-Riot-Token': riotApiKey },
      signal: AbortSignal.timeout(5000),
      next: { revalidate: options.revalidate, tags: options.tags },
    });
  } catch (error) {
    log.error(`Network error while fetching ${options.what}`, error);
    throw new MatchApiError('Failed to connect to Riot API. Please try again later', 503);
  }

  if (!response.ok) {
    log.error(
      `Failed to fetch ${options.what}: ${response.status}, ${response.statusText} (${url})`,
    );

    // Map Riot API status codes to appropriate errors
    switch (response.status) {
      case 404:
        throw new MatchApiError(options.notFound, 404);
      case 429:
        throw new MatchApiError('Rate limit exceeded. Please try again later', 429);
      case 403:
        throw new MatchApiError('API access forbidden. Check API key', 403);
      default:
        throw new MatchApiError(
          `Failed to fetch ${options.what} (${response.status})`,
          response.status >= 500 ? 502 : 400,
        );
    }
  }

  return response.json() as Promise<T>;
}

/**
 * Server-side function to fetch the puuid of a player by their game name and tag line.
 * @returns {Promise<string>} A promise of the player's PUUID.
 */
async function getPlayerPUUIDByGameNameAndTagLine(
  gameName: string,
  tagLine: string,
): Promise<string> {
  const data = await riotFetch<{ puuid?: unknown }>(
    `https://europe.api.riotgames.com/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(gameName)}/${encodeURIComponent(tagLine)}`,
    {
      what: `PUUID of ${gameName}#${tagLine}`,
      notFound: `Player ${gameName}#${tagLine} not found`,
      revalidate: 1800, // 30 minutes cache
      tags: ['PUUID', `PUUID-${gameName}-${tagLine}`],
    },
  );

  if (typeof data.puuid !== 'string') {
    log.error('Unexpected response shape when fetching player PUUID', { data });
    throw new MatchApiError('Invalid response from Riot API', 502);
  }

  return data.puuid;
}

type RiotParticipant = { puuid: string; teamId: number; riotId: string; championId: number };

/**
 * Server-side function to fetch the current match data of a player by their PUUID.
 * @param {string} puuid - The player's PUUID.
 * @returns {Promise<TParticipant[]>} A promise of the current match participants.
 */
async function getCurrentMatchByPUUID(puuid: string): Promise<TParticipant[]> {
  const data = await riotFetch<{ participants: RiotParticipant[] }>(
    `https://euw1.api.riotgames.com/lol/spectator/v5/active-games/by-summoner/${puuid}`,
    {
      what: 'current match',
      notFound: 'Player is not currently in an active game',
      revalidate: 120, // 2 minutes cache
      tags: ['CurrentMatch', `CurrentMatch-${puuid}`],
    },
  );

  const champions = await getLatestChampions();

  return data.participants.map((participant) => {
    const champion = champions.find((c) => c.key === String(participant.championId));
    return {
      ...participant,
      championName: champion?.name || 'Unknown Champion',
      championImage: champion?.image || '',
    };
  });
}

/**
 * Gets the current match participants for a player identified by their game name and tag line.
 * @param {string} gameName - The player's game name.
 * @param {string} tagLine - The player's tag line.
 * @returns {Promise<TParticipant[]>} A promise of the current match participants.
 */
export async function getCurrentMatchByGameNameAndTagLine(
  gameName: string,
  tagLine: string,
): Promise<TParticipant[]> {
  const puuid = await getPlayerPUUIDByGameNameAndTagLine(gameName, tagLine);
  return getCurrentMatchByPUUID(puuid);
}
