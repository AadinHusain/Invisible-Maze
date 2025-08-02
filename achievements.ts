import type { Achievement, PlayerProgress, Difficulty, PlayerInventory, PlayerUpgrades, AchievementCheckStats } from './types';
import { levelsByDifficulty } from './levels';
import { UPGRADES } from './upgrades';

const checkAllLevels3Stars = (difficulty: Difficulty, progress: PlayerProgress): boolean => {
    const levels = levelsByDifficulty[difficulty];
    const difficultyProgress = progress[difficulty] || {};
    return levels.every(level => difficultyProgress[level.level] === 3);
};

const getTotalStars = (progress: PlayerProgress): number => {
    return Object.values(progress).reduce((total, difficultyProgress) => {
        return total + Object.values(difficultyProgress).reduce((sum, stars) => sum + stars, 0);
    }, 0);
}

export const achievementsList: Achievement[] = [
    {
        id: 'first_win',
        name: 'First Discovery',
        description: 'Finish your first area.',
        reward: 25,
        check: (stats) => !!stats.completion?.starsEarned && stats.completion.starsEarned > 0,
    },
    {
        id: 'first_3_star',
        name: 'Perfect!',
        description: 'Get 3 stars on any area.',
        reward: 50,
        check: (stats) => stats.completion?.starsEarned === 3,
    },
    {
        id: 'no_hit_win',
        name: 'Little Ghost',
        description: 'Finish an area without bumping into any walls.',
        reward: 75,
        check: (stats) => stats.completion?.wallHits === 0,
    },
    {
        id: 'locksmith',
        name: 'Key Finder',
        description: 'Find a key and unlock a door.',
        reward: 75,
        check: (stats) => !!stats.completion?.keyCollected,
    },
    {
        id: 'no_peek_win_hard',
        name: 'Brave Explorer',
        description: 'Finish a Hard area without Peeking.',
        reward: 150,
        check: (stats) => stats.completion?.difficulty === 'hard' && !stats.completion.peekUsed,
    },
    {
        id: 'teleporter_win',
        name: 'Magic Portal',
        description: 'Finish an area after using a teleporter.',
        reward: 50,
        check: (stats) => !!stats.completion?.teleporterUsed,
    },
     {
        id: 'diver',
        name: 'Deep Delver',
        description: 'Reach Depth 10 in an Endless Adventure.',
        reward: 250,
        check: (stats) => (stats.endless?.maxDepth ?? 0) >= 10,
    },
    {
        id: 'abyssal_explorer',
        name: 'Fearless Adventurer',
        description: 'Reach Depth 25 in an Endless Adventure.',
        reward: 750,
        check: (stats) => (stats.endless?.maxDepth ?? 0) >= 25,
    },
    {
        id: 'all_easy_3_stars',
        name: 'Easy World Expert',
        description: 'Get 3 stars on all areas in the Easy world.',
        reward: 200,
        check: (_, progress) => checkAllLevels3Stars('easy', progress),
    },
    {
        id: 'all_medium_3_stars',
        name: 'Medium World Expert',
        description: 'Get 3 stars on all areas in the Medium world.',
        reward: 400,
        check: (_, progress) => checkAllLevels3Stars('medium', progress),
    },
    {
        id: 'all_hard_3_stars',
        name: 'Hard World Expert',
        description: 'Get 3 stars on all areas in the Hard world.',
        reward: 800,
        check: (_, progress) => checkAllLevels3Stars('hard', progress),
    },
    {
        id: 'grand_master',
        name: 'Maze Master',
        description: 'Get 3 stars on every area in the game.',
        reward: 2000,
        check: (_, progress) => checkAllLevels3Stars('easy', progress) && checkAllLevels3Stars('medium', progress) && checkAllLevels3Stars('hard', progress),
    },
    {
        id: 'total_stars_100',
        name: 'Starry Night',
        description: 'Collect a total of 100 stars.',
        reward: 100,
        check: (_, progress) => getTotalStars(progress) >= 100,
    },
    {
        id: 'rich',
        name: 'Firefly Collector',
        description: 'Hold 1,000 Fireflies at once.',
        reward: 100,
        check: (stats, _, __, fireflies) => fireflies >= 1000,
    },
    {
        id: 'shopper',
        name: 'Sweet Tooth',
        description: 'Buy any item from the Candy Shop.',
        reward: 25,
        check: (stats, progress, inventory) => 
            Object.values(inventory).some(count => count > 0)
    },
    {
        id: 'upgraded',
        name: 'Well Equipped',
        description: 'Get your first upgrade from your backpack.',
        reward: 50,
        check: (stats, progress, inventory, fireflies, upgrades) =>
            Object.values(upgrades).some(level => level > 0),
    },
    {
        id: 'maxed_out',
        name: 'Fully Kitted',
        description: 'Fully upgrade any item in your backpack.',
        reward: 250,
        check: (stats, progress, inventory, fireflies, upgrades) =>
            Object.entries(upgrades).some(([key, level]) => {
                const upgradeConfig = UPGRADES[key as keyof typeof UPGRADES];
                return level === upgradeConfig.maxLevel;
            }),
    },
    {
        id: 'on_the_edge',
        name: 'Just In Time',
        description: 'Finish an area using the exact number of moves for the star objective.',
        reward: 100,
        check: (stats) => {
            const c = stats.completion;
            if (!c || !c.difficulty || !c.levelNumber) return false;
            const levelConfig = levelsByDifficulty[c.difficulty].find(l => l.level === c.levelNumber);
            if (!levelConfig) return false;
            return c.moveCount === levelConfig.starMoveLimit;
        },
    },
    {
        id: 'hardcore_ghost',
        name: 'Super Sneaky',
        description: 'Finish a Hard area with zero bumps.',
        reward: 200,
        check: (stats) => stats.completion?.difficulty === 'hard' && stats.completion?.wallHits === 0,
    },
    {
        id: 'just_scraping_by',
        name: 'Phew!',
        description: 'Finish an area with only one star.',
        reward: 40,
        check: (stats) => stats.completion?.starsEarned === 1,
    },
    {
        id: 'endless_riches',
        name: 'Endless Bounty',
        description: 'Get over 500 Fireflies in a single Endless Adventure.',
        reward: 300,
        check: (stats) => (stats.endless?.totalFireflies ?? 0) >= 500,
    },
    {
        id: 'master_of_all',
        name: 'Master Adventurer',
        description: 'Fully upgrade everything in your backpack.',
        reward: 1000,
        check: (stats, progress, inventory, fireflies, upgrades) =>
            Object.keys(UPGRADES).every(key => {
                const upgKey = key as keyof typeof UPGRADES;
                return (upgrades[upgKey] || 0) >= UPGRADES[upgKey].maxLevel;
            }),
    },
    {
        id: 'collector',
        name: 'Hoarder',
        description: 'Hold at least 5 of every item from the shop.',
        reward: 150,
        check: (stats, progress, inventory) => 
            (inventory.extraPeek >= 5 && inventory.friendlyWhisper >= 5 && inventory.magicShoes >= 5),
    },
];