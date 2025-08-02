export interface Cell {
  x: number;
  y: number;
  walls: {
    top: boolean;
    right: boolean;
    bottom: boolean;
    left: boolean;
  };
  visited: boolean;
  teleporter?: Position; // Optional: if this cell is a teleporter, where does it go?
  isKey?: boolean;
  isDoor?: boolean;
}

export type MazeGrid = Cell[][];

export interface Position {
  x: number;
  y: number;
}

export type Direction = 'up' | 'down' | 'left' | 'right';

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface Level {
    level: number;
    width: number;
    height: number;
    seed: number;
    starMoveLimit: number;
}

export interface PlayerProgress {
  [difficulty: string]: {
    [levelNumber: number]: number; // Stores star count (0-3) for each level
  }
}

export interface CurrentLevelData {
  difficulty: Difficulty;
  levelNumber: number;

  levelName: string | null;
  lore: string | null;
  maze: MazeGrid;
  startPos: Position;
  endPos: Position;
  beaconPos?: Position;
  teleporters: {from: Position, to: Position}[];
  keyPos?: Position;
  doorPos?: Position;
}

export interface CompletionData {
  levelNumber: number;
  starsEarned: number;
  moveCount: number;
  peekUsed: boolean;
  firefliesEarned: number;
  difficulty: Difficulty;
  wallHits: number;
  teleporterUsed: boolean;
  keyCollected: boolean;
  newlyUnlocked: Achievement[];
}

export interface PlayerSettings {
    masterVolume: number; // 0 to 1
    vibration: boolean;
}

export type ShopItemKey = 'extraPeek' | 'friendlyWhisper' | 'magicShoes';

export type PlayerInventory = {
    [key in ShopItemKey]: number;
};

export type UpgradeKey = 'longerLook' | 'kneePads' | 'fireflyJar' | 'betterHearing';

export interface PlayerUpgrades {
    [key: string]: number;
};

export interface EndlessRunData {
    isActive: boolean;
    depth: number;
    firefliesEarned: number;
    seed: number;
}

export interface EndlessCompletionData {
    maxDepth: number;
    totalFireflies: number;
}

export type AchievementCheckStats = {
    completion?: Partial<CompletionData>;
    endless?: Partial<EndlessCompletionData>;
}

export interface Achievement {
    id: string;
    name: string;
    description: string;
    reward: number;
    check: (stats: AchievementCheckStats, progress: PlayerProgress, inventory: PlayerInventory, fireflies: number, upgrades: PlayerUpgrades) => boolean;
}

export interface UnlockedAchievements {
    [id: string]: {
        unlockedAt: string; // ISO date string
    }
}