import { useState, useCallback } from 'react';
import type { MazeGrid, Cell, Position, Difficulty } from '../types';

/**
 * A simple seedable pseudo-random number generator.
 * This is used to ensure that the maze generation is deterministic
 * for a given seed, so levels are always the same.
 * @param seed The seed for the generator.
 * @returns A function that returns a new random number each time it's called.
 */
const mulberry32 = (seed: number) => {
  return () => {
    let t = seed += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  }
}

const findReachableCells = (grid: MazeGrid, startPos: Position): Set<string> => {
    const reachable = new Set<string>();
    const queue = [startPos];
    reachable.add(`${startPos.x},${startPos.y}`);

    while (queue.length > 0) {
        const current = queue.shift()!;
        const { x, y } = current;
        const cell = grid[y][x];

        if (y > 0 && !cell.walls.top) {
            const next = { x, y: y - 1 };
            if (!reachable.has(`${next.x},${next.y}`)) {
                reachable.add(`${next.x},${next.y}`);
                queue.push(next);
            }
        }
        if (x < grid[0].length - 1 && !cell.walls.right) {
            const next = { x: x + 1, y };
            if (!reachable.has(`${next.x},${next.y}`)) {
                reachable.add(`${next.x},${next.y}`);
                queue.push(next);
            }
        }
        if (y < grid.length - 1 && !cell.walls.bottom) {
            const next = { x, y: y + 1 };
            if (!reachable.has(`${next.x},${next.y}`)) {
                reachable.add(`${next.x},${next.y}`);
                queue.push(next);
            }
        }
        if (x > 0 && !cell.walls.left) {
            const next = { x: x - 1, y };
            if (!reachable.has(`${next.x},${next.y}`)) {
                reachable.add(`${next.x},${next.y}`);
                queue.push(next);
            }
        }
    }
    return reachable;
}


/**
 * Custom hook for generating and managing the maze structure.
 *
 * @returns An object containing the maze grid, start/end positions, and a function to generate a new maze.
 */
export const useMaze = () => {
  const [maze, setMaze] = useState<MazeGrid>([]);
  const [startPos, setStartPos] = useState<Position>({ x: 0, y: 0 });
  const [endPos, setEndPos] = useState<Position>({ x: 0, y: 0 });

  /**
   * Generates a new maze using a randomized Depth-First Search (DFS) algorithm.
   * This ensures every new game has a unique, solvable maze layout.
   */
  const generateMaze = useCallback((width: number, height: number, seed: number, difficulty: Difficulty) => {
    const random = mulberry32(seed);

    // 1. Initialize grid: Create a grid of cells, each with all four walls intact.
    const grid: MazeGrid = Array.from({ length: height }, (_, y) =>
      Array.from({ length: width }, (_, x) => ({
        x,
        y,
        walls: { top: true, right: true, bottom: true, left: true },
        visited: false,
      }))
    );

    const stack: Cell[] = [];
    const currentStartPos = { x: 0, y: 0 };
    const currentEndPos = { x: width - 1, y: height - 1 };
    
    let current = grid[currentStartPos.y][currentStartPos.x];
    current.visited = true;
    stack.push(current);

    // 2. DFS traversal to carve paths
    while (stack.length > 0) {
      current = stack.pop()!;
      
      const neighbors: { cell: Cell, wall: 'top' | 'right' | 'bottom' | 'left' }[] = [];
      const { x, y } = current;

      if (y > 0 && !grid[y - 1][x].visited) neighbors.push({ cell: grid[y - 1][x], wall: 'top' });
      if (x < width - 1 && !grid[y][x + 1].visited) neighbors.push({ cell: grid[y][x + 1], wall: 'right' });
      if (y < height - 1 && !grid[y + 1][x].visited) neighbors.push({ cell: grid[y + 1][x], wall: 'bottom' });
      if (x > 0 && !grid[y][x - 1].visited) neighbors.push({ cell: grid[y][x - 1], wall: 'left' });

      if (neighbors.length > 0) {
        stack.push(current);
        const { cell: next, wall } = neighbors[Math.floor(random() * neighbors.length)];

        if (wall === 'top') { current.walls.top = false; next.walls.bottom = false; }
        else if (wall === 'right') { current.walls.right = false; next.walls.left = false; }
        else if (wall === 'bottom') { current.walls.bottom = false; next.walls.top = false; }
        else if (wall === 'left') { current.walls.left = false; next.walls.right = false; }

        next.visited = true;
        stack.push(next);
      }
    }
    
    // Reset visited flags for other algorithms
    grid.forEach(row => row.forEach(cell => cell.visited = false));
    const allCells: Position[] = grid.flat().map(c => ({x: c.x, y: c.y}));

    let keyPos: Position | undefined = undefined;
    let doorPos: Position | undefined = undefined;
    
    // --- Place Key and Door ---
    if (difficulty === 'medium' || difficulty === 'hard') {
        const reachableFromStart = findReachableCells(grid, currentStartPos);
        const possibleCells = allCells.filter(p => 
            reachableFromStart.has(`${p.x},${p.y}`) &&
            !(p.x === currentStartPos.x && p.y === currentStartPos.y) &&
            !(p.x === currentEndPos.x && p.y === currentEndPos.y)
        );

        if (possibleCells.length >= 2) {
            let attempts = 0;
            while (attempts < 20) {
                const idx1 = Math.floor(random() * possibleCells.length);
                let idx2 = Math.floor(random() * possibleCells.length);
                if (idx1 === idx2) {
                   idx2 = (idx2 + 1) % possibleCells.length;
                }
                
                const tempKeyPos = possibleCells[idx1];
                const tempDoorPos = possibleCells[idx2];
                
                // Temporarily place door and key
                grid[tempDoorPos.y][tempDoorPos.x].isDoor = true;
                grid[tempKeyPos.y][tempKeyPos.x].isKey = true;

                // Create a temporary grid where the door is a wall
                const gridWithDoorWall = JSON.parse(JSON.stringify(grid));
                const doorCell = gridWithDoorWall[tempDoorPos.y][tempDoorPos.x];
                doorCell.walls = {top: true, right: true, bottom: true, left: true};

                const canReachKey = findReachableCells(gridWithDoorWall, currentStartPos).has(`${tempKeyPos.x},${tempKeyPos.y}`);
                const canReachEndFromKey = findReachableCells(grid, tempKeyPos).has(`${currentEndPos.x},${currentEndPos.y}`);
                
                // Cleanup temporary placement
                grid[tempDoorPos.y][tempDoorPos.x].isDoor = false;
                grid[tempKeyPos.y][tempKeyPos.x].isKey = false;
                
                if (canReachKey && canReachEndFromKey) {
                    keyPos = tempKeyPos;
                    doorPos = tempDoorPos;
                    break; // Found a valid placement
                }
                attempts++;
            }
        }
    }

    if (keyPos) grid[keyPos.y][keyPos.x].isKey = true;
    if (doorPos) grid[doorPos.y][doorPos.x].isDoor = true;
    
    // --- Place Teleporters ---
    let teleporters: {from: Position, to: Position}[] = [];
    const teleporterCount = difficulty === 'medium' ? 1 : difficulty === 'hard' ? 2 : 0;
    
    for (let i = 0; i < teleporterCount; i++) {
        let attempts = 0;
        while(attempts < 50) {
            const pos1 = allCells[Math.floor(random() * allCells.length)];
            const pos2 = allCells[Math.floor(random() * allCells.length)];

            const isInvalidPos = (p: Position) => (
                (p.x === currentStartPos.x && p.y === currentStartPos.y) ||
                (p.x === currentEndPos.x && p.y === currentEndPos.y) ||
                (keyPos && p.x === keyPos.x && p.y === keyPos.y) ||
                (doorPos && p.x === doorPos.x && p.y === doorPos.y) ||
                grid[p.y][p.x].teleporter !== undefined
            );
            
            if (!isInvalidPos(pos1) && !isInvalidPos(pos2) && (pos1.x !== pos2.x || pos1.y !== pos2.y)) {
                grid[pos1.y][pos1.x].teleporter = pos2;
                grid[pos2.y][pos2.x].teleporter = pos1;
                teleporters.push({ from: pos1, to: pos2 });
                break;
            }
            attempts++;
        }
    }


    let beaconPos: Position | undefined = undefined;
    if (difficulty === 'hard') {
        const possibleBeaconCells: Position[] = [];
        for(let y = 0; y < height; y++) {
            for(let x = 0; x < width; x++) {
                // Exclude start and end positions, and maybe a small radius around them
                const isStart = x === currentStartPos.x && y === currentStartPos.y;
                const isEnd = x === currentEndPos.x && y === currentEndPos.y;
                if (!isStart && !isEnd) {
                    possibleBeaconCells.push({ x, y });
                }
            }
        }
        if (possibleBeaconCells.length > 0) {
            beaconPos = possibleBeaconCells[Math.floor(random() * possibleBeaconCells.length)];
        }
    }
    
    setMaze(grid);
    setStartPos(currentStartPos);
    setEndPos(currentEndPos);
    
    return { generatedMaze: grid, generatedStartPos: currentStartPos, generatedEndPos: currentEndPos, generatedBeaconPos: beaconPos, generatedTeleporters: teleporters, generatedKeyPos: keyPos, generatedDoorPos: doorPos };
  }, []);

  return { maze, startPos, endPos, generateMaze };
};