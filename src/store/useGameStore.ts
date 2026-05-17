import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ChildUser, Achievement } from '../types/game';

interface GameStore {
  user: ChildUser | null;
  achievements: Achievement[];
  soundMuted: boolean;
  musicMuted: boolean;
  selectedAvatar: string;
  
  // Actions
  setUser: (user: ChildUser | null) => void;
  initializeUser: (name: string, avatar: string) => void;
  addXP: (amount: number) => { leveledUp: boolean; newLevel: number };
  addCoins: (amount: number) => void;
  toggleSound: () => void;
  toggleMusic: () => void;
  setAvatar: (avatar: string) => void;
  incrementStreak: () => void;
  
  // Achievements
  updateAchievementProgress: (id: string, amount: number) => void;
  unlockAchievement: (id: string) => void;
  resetGameStore: () => void;
}

const DEFAULT_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first_flip',
    title: 'First Flip!',
    description: 'Find a match in the Memory game',
    icon: '🧠',
    coinsReward: 50,
    xpReward: 100,
    targetCount: 1,
    currentCount: 0,
    isUnlocked: false
  },
  {
    id: 'pop_master',
    title: 'Balloon Popper',
    description: 'Pop 20 balloons in Balloon Pop',
    icon: '🎈',
    coinsReward: 100,
    xpReward: 200,
    targetCount: 20,
    currentCount: 0,
    isUnlocked: false
  },
  {
    id: 'math_whiz',
    title: 'Math Whiz',
    description: 'Answer 5 math questions correctly in a row',
    icon: '✏️',
    coinsReward: 150,
    xpReward: 300,
    targetCount: 5,
    currentCount: 0,
    isUnlocked: false
  },
  {
    id: 'speedy_runner',
    title: 'Speedy Runner',
    description: 'Run 100 meters in Endless Runner',
    icon: '🏃',
    coinsReward: 120,
    xpReward: 250,
    targetCount: 100,
    currentCount: 0,
    isUnlocked: false
  },
  {
    id: 'puzzle_master',
    title: 'Puzzle Master',
    description: 'Place 4 pieces in the Drag & Drop Puzzle',
    icon: '🧩',
    coinsReward: 80,
    xpReward: 150,
    targetCount: 4,
    currentCount: 0,
    isUnlocked: false
  }
];

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      user: null,
      achievements: DEFAULT_ACHIEVEMENTS,
      soundMuted: false,
      musicMuted: false,
      selectedAvatar: '🦖',

      setUser: (user) => set({ user }),
      
      initializeUser: (name, avatar) => {
        const newUser: ChildUser = {
          id: 'child-' + Math.random().toString(36).substr(2, 9),
          name,
          avatar,
          level: 1,
          xp: 0,
          xpNeeded: 100,
          coins: 100,
          streak: 1,
          lastPlayed: new Date().toISOString(),
          badges: []
        };
        set({ user: newUser, achievements: DEFAULT_ACHIEVEMENTS });
      },

      addXP: (amount) => {
        const state = get();
        if (!state.user) return { leveledUp: false, newLevel: 1 };
        
        let newXP = state.user.xp + amount;
        let newLevel = state.user.level;
        let newXPNeeded = state.user.xpNeeded;
        let leveledUp = false;

        while (newXP >= newXPNeeded) {
          newXP -= newXPNeeded;
          newLevel += 1;
          newXPNeeded = Math.round(newXPNeeded * 1.5);
          leveledUp = true;
        }

        const updatedUser = {
          ...state.user,
          level: newLevel,
          xp: newXP,
          xpNeeded: newXPNeeded
        };

        if (leveledUp) {
          // Award level up bonus coins
          updatedUser.coins += newLevel * 50;
        }

        set({ user: updatedUser });
        return { leveledUp, newLevel };
      },

      addCoins: (amount) => {
        const state = get();
        if (!state.user) return;
        set({
          user: {
            ...state.user,
            coins: state.user.coins + amount
          }
        });
      },

      toggleSound: () => set((state) => ({ soundMuted: !state.soundMuted })),
      toggleMusic: () => set((state) => ({ musicMuted: !state.musicMuted })),
      setAvatar: (avatar) => set((state) => {
        if (state.user) {
          return {
            user: { ...state.user, avatar },
            selectedAvatar: avatar
          };
        }
        return { selectedAvatar: avatar };
      }),

      incrementStreak: () => {
        const state = get();
        if (!state.user) return;
        const lastPlayed = new Date(state.user.lastPlayed);
        const today = new Date();
        const diffTime = Math.abs(today.getTime() - lastPlayed.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        let newStreak = state.user.streak;
        if (diffDays === 1) {
          newStreak += 1;
        } else if (diffDays > 1) {
          newStreak = 1;
        }

        set({
          user: {
            ...state.user,
            streak: newStreak,
            lastPlayed: today.toISOString()
          }
        });
      },

      updateAchievementProgress: (id, amount) => {
        const state = get();
        const updatedAchievements = state.achievements.map((ach) => {
          if (ach.id === id && !ach.isUnlocked) {
            const nextCount = Math.min(ach.currentCount + amount, ach.targetCount);
            const isNowUnlocked = nextCount >= ach.targetCount;
            
            if (isNowUnlocked) {
              // Award bonus XP and coins
              get().addXP(ach.xpReward);
              get().addCoins(ach.coinsReward);
              
              // Trigger confetti or sound in UI
              return {
                ...ach,
                currentCount: nextCount,
                isUnlocked: true,
                unlockedAt: new Date().toISOString()
              };
            }
            return {
              ...ach,
              currentCount: nextCount
            };
          }
          return ach;
        });

        set({ achievements: updatedAchievements });
      },

      unlockAchievement: (id) => {
        const state = get();
        const updatedAchievements = state.achievements.map((ach) => {
          if (ach.id === id && !ach.isUnlocked) {
            get().addXP(ach.xpReward);
            get().addCoins(ach.coinsReward);
            return {
              ...ach,
              isUnlocked: true,
              unlockedAt: new Date().toISOString(),
              currentCount: ach.targetCount
            };
          }
          return ach;
        });
        set({ achievements: updatedAchievements });
      },

      resetGameStore: () => {
        set({ user: null, achievements: DEFAULT_ACHIEVEMENTS });
      }
    }),
    {
      name: 'funland-game-store',
      partialize: (state) => ({
        user: state.user,
        achievements: state.achievements,
        soundMuted: state.soundMuted,
        musicMuted: state.musicMuted,
        selectedAvatar: state.selectedAvatar
      })
    }
  )
);
