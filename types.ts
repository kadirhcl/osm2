
export enum MatchStatus {
  UPCOMING = 'UPCOMING',
  FINISHED = 'FINISHED'
}

export type StrategyProfile = 'SAFE' | 'BALANCED' | 'AGGRESSIVE';
export type ChaosLevel = 'NORMAL' | 'TENSE' | 'CHAOS' | 'APOCALYPSE';

export interface SquadPlayer {
  id: string;
  name: string;
  position: string;
  rating: number;
}

export interface LeagueTeam {
  id: string;
  name: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  gf: number;
  ga: number;
  gd: number;
  points: number;
  logo?: string;
}

export interface ManagerCard {
  id: string;
  name: string;
  description: string;
  boost: number;
  type: string;
  rarity: 'COMMON' | 'RARE' | 'LEGENDARY';
}

export interface AuditEntry {
  id: string;
  userName: string;
  action: string;
  timestamp: string;
  week: number;
}

export interface Match {
  id: string;
  week: number;
  homeTeam: string;
  awayTeam: string;
  date: string;
  odds: {
    home: number;
    draw: number;
    away: number;
    over25?: number;
    under25?: number;
    firstScorer?: number;
  };
  status: MatchStatus;
  isLocked?: boolean;
  isCalculated?: boolean;
  isDerby?: boolean;
  result?: 'home' | 'draw' | 'away';
  homeScore?: number;
  awayScore?: number;
  firstScorer?: string;
  lastMinuteEvent?: string;
  stadium?: string;
  referee?: string;
  attendance?: number;
  comments?: { userName: string, text: string, timestamp: string }[];
}

export interface BetSelection {
  matchId: string;
  homeTeam: string;
  awayTeam: string;
  type: '1x2' | 'over_under' | 'first_scorer';
  choice: string; 
  odds: number;
  status: 'pending' | 'won' | 'lost';
}

export interface BetComment {
  id: string;
  userName: string;
  text: string;
  timestamp: string;
}

export interface Bet {
  id: string;
  userId: string;
  userName?: string;
  selections: BetSelection[];
  amount: number;
  totalOdds: number;
  boostedOdds?: number;
  status: 'pending' | 'won' | 'lost';
  timestamp: string;
  hash: string;
  isPublic: boolean;
  appliedCardId?: string;
  votes?: { up: number, down: number, voters: string[] };
  comments?: BetComment[];
  deathReason?: string;
}

export interface UserMission {
  id: string;
  title: string;
  description: string;
  reward: number;
  status: 'active' | 'completed';
  type: 'NO_AWAY' | 'SINGLE_ONLY' | 'MIN_ODDS' | 'WIN_STREAK';
}

export interface User {
  id: string;
  name: string;
  balance: number;
  totalBets: number;
  avatar: string;
  password?: string;
  isBankrupt?: boolean;
  isTilted?: boolean;
  strategy: StrategyProfile;
  following: string[];
  cards: string[];
  bio?: string;
  activeMissions: UserMission[];
  seasonHistory: string[];
  title?: string;
  streak: { count: number, type: 'win' | 'loss' | 'neutral' };
  lastWheelSpin?: string; 
  shameRecords: string[];
  managedTeamId?: string; // Link to a LeagueTeam
  isAdmin?: boolean;
}

export interface Notification {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'ai' | 'kaos';
}

export interface PasswordResetRequest {
  id: string;
  userId: string;
  userName: string;
  status: 'pending' | 'approved' | 'rejected';
  timestamp: string;
}
