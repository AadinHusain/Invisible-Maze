import type { Level, Difficulty } from './types';

const levelConfigs: { [key in Difficulty]: { baseSize: number, sizeIncrement: number, moveFactor: number } } = {
    easy: { baseSize: 5, sizeIncrement: 0.2, moveFactor: 2.5 },
    medium: { baseSize: 10, sizeIncrement: 0.4, moveFactor: 2.2 },
    hard: { baseSize: 18, sizeIncrement: 0.5, moveFactor: 2.0 },
};

function generateLevelsForDifficulty(difficulty: Difficulty, count: number): Level[] {
    const levels: Level[] = [];
    const config = levelConfigs[difficulty];

    for (let i = 1; i <= count; i++) {
        const width = Math.floor(config.baseSize + (i * config.sizeIncrement));
        const height = Math.floor(width * 1.2); // Maintain a slightly taller aspect ratio
        
        // A simple formula to generate a unique seed for each level across all difficulties
        const seed = (i * 1000) + (difficulty === 'easy' ? 1 : difficulty === 'medium' ? 2 : 3);
        
        // Estimate the optimal path length and add a buffer for the move limit
        const estimatedOptimalMoves = (width + height) * 1.5;
        const starMoveLimit = Math.ceil(estimatedOptimalMoves * config.moveFactor);

        levels.push({
            level: i,
            width,
            height,
            seed,
            starMoveLimit
        });
    }
    return levels;
}

export const levelsByDifficulty: { [key in Difficulty]: Level[] } = {
    easy: generateLevelsForDifficulty('easy', 50),
    medium: generateLevelsForDifficulty('medium', 50),
    hard: generateLevelsForDifficulty('hard', 50),
};