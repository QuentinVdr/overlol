export type TPlayerLeaderboard = {
  playerName: string;
  rank: string;
  lp: number;
  /** Ladder position in the region, null when op.gg does not show one */
  regionRank: number | null;
};
