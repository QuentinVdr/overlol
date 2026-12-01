'use client';

import type { TChampion } from '@/types/ChampionType';
import { createContext, ReactNode, useContext } from 'react';

const ChampionsContext = createContext<TChampion[]>([]);

export function ChampionsProvider({
  champions,
  children,
}: Readonly<{ champions: TChampion[]; children: ReactNode }>) {
  return <ChampionsContext.Provider value={champions}>{children}</ChampionsContext.Provider>;
}

export function useChampions(): TChampion[] {
  return useContext(ChampionsContext);
}
