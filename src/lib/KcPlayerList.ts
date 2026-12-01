import { TKcPlayer } from '@/types/KcPlayerType';
import { TRiotAccount } from '@/types/RiotAccountType';

// https://dpm.lol/leaderboards/kc

const kcLecPlayerAccountList: { [key: string]: TRiotAccount[] } = {
  // KC LEC Roster
  Canna: [{ riotPseudo: 'Katze', tagLine: 'myao' }],
  SkewMond: [{ riotPseudo: 'KC SkewMond', tagLine: '33275' }],
  Kyeahoo: [{ riotPseudo: 'kyeahOOOOOOOOOOO', tagLine: 'FFFFF' }],
  Caliste: [{ riotPseudo: 'KC NEXT ADKING', tagLine: 'EUW' }],
  Busio: [{ riotPseudo: 'basil', tagLine: 'fan' }],
};

const kcbPlayerAccountList: { [key: string]: TRiotAccount[] } = {
  // KC Blue Roster
  Tao: [{ riotPseudo: 'xhtao', tagLine: '3100' }],
  Oleg: [{ riotPseudo: 'OLEG INSEC', tagLine: 'OLEG' }],
  Panda: [{ riotPseudo: 'KC NEXT MIDKING', tagLine: 'PANDA' }],
  Looki: [{ riotPseudo: 'Looki', tagLine: 'KCB' }],
  Myrtus: [{ riotPseudo: 'Myrtus', tagLine: 'P38' }],
};

const kcbsPlayerAccountList: { [key: string]: TRiotAccount[] } = {
  // KC BS Roster
  // Koala: [{ riotPseudo: 'Awful Things', tagLine: 'Koala' }],
  // Gwen: [{ riotPseudo: 'ttv gwenーnlol', tagLine: 'zeri' }],
  // Alaric: [{ riotPseudo: '140 6', tagLine: '2027' }],
};

export const kcPlayersAccountList: { [key: string]: TRiotAccount[] } = {
  ...kcLecPlayerAccountList,
  ...kcbPlayerAccountList,
  ...kcbsPlayerAccountList,
};

export const kcPlayerNameAndTeamList: TKcPlayer[] = [
  ...Object.keys(kcLecPlayerAccountList).map((name) => ({ name, team: 'KC' })),
  ...Object.keys(kcbPlayerAccountList).map((name) => ({ name, team: 'KCB' })),
  ...Object.keys(kcbsPlayerAccountList).map((name) => ({ name, team: 'KCBS' })),
];
