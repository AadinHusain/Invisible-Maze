import type { UpgradeKey } from "./types";

interface UpgradeData {
    name: string;
    baseDescription: string; // Describes the core function of the upgrade.
    levelDescription: (value: number) => string; // Describes the effect at a specific value.
    maxLevel: number;
    cost: number[]; // Cost for level 1, 2, 3...
    values: number[]; // Effect value for level 0, 1, 2, 3...
}

export const UPGRADES: Record<UpgradeKey, UpgradeData> = {
    longerLook: {
        name: "Longer Look",
        baseDescription: "Lets you Peek for a longer amount of time.",
        levelDescription: (value) => `+${value}s`,
        maxLevel: 3,
        cost: [200, 350, 500],
        values: [0, 1, 2, 3],
    },
    kneePads: {
        name: "Knee Pads",
        baseDescription: "Sturdy knee pads absorb bumps without startling you.",
        levelDescription: (value) => `Absorbs ${value} bump${value !== 1 ? 's' : ''}`,
        maxLevel: 3,
        cost: [300, 500, 800],
        values: [0, 1, 2, 3],
    },
    fireflyJar: {
        name: "Bigger Firefly Jar",
        baseDescription: "Find extra Fireflies in hidden places.",
        levelDescription: (value) => `+${value} Fireflies`,
        maxLevel: 4,
        cost: [400, 600, 900, 1200],
        values: [0, 2, 4, 6, 8],
    },
    betterHearing: {
        name: "Better Hearing",
        baseDescription: "Lets you hear the magic chime from further away.",
        levelDescription: (value) => `+${value * 100}% range`,
        maxLevel: 3,
        cost: [150, 300, 450],
        values: [0, 0.25, 0.50, 0.75],
    },
};