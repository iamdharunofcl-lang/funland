export interface ChildUser {
  id: string;
  name: string;
  avatar: string;
  level: number;
  xp: number;
  xpNeeded: number;
  coins: number;
  streak: number;
  lastPlayed: string;
  badges: string[];
}

export interface GameScore {
  id: string;
  userId: string;
  gameId: string;
  score: number;
  levelReached?: number;
  playedAt: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt?: string;
  coinsReward: number;
  xpReward: number;
  targetCount: number;
  currentCount: number;
  isUnlocked: boolean;
}

export interface GameBadge {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: string;
}

export interface PlaytimeSession {
  id: string;
  userId: string;
  gameId: string;
  durationSeconds: number;
  playedAt: string;
}
