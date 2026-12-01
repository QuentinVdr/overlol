import { getKcLeaderboard } from '@/lib/leaderboardApi';

export const dynamic = 'force-dynamic';

export default async function LeaderboardOverlay() {
  // Already sorted by region rank, and returns [] on failure
  const leaderboard = await getKcLeaderboard();

  return (
    <div className="absolute top-[148px] left-[72px] flex h-174 w-[454px] flex-col justify-evenly gap-2 bg-zinc-900/40 text-[20px] font-bold text-white">
      {leaderboard.length > 0 ? (
        leaderboard.map((player, index) => (
          <div key={player.playerName}>
            #{index + 1}. {player.playerName}:{' '}
            <span className="capitalize">{player.rank.toLowerCase()}</span>
            {player.rank !== 'Unranked' &&
              ` ${player.lp}LP [Rank: ${player.regionRank?.toLocaleString('en-US') ?? 'N/A'}]`}
          </div>
        ))
      ) : (
        <div className="self-center">No leaderboard data available.</div>
      )}
    </div>
  );
}
