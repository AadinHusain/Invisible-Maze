
import React, { useState, useEffect, useCallback, useMemo, useRef, useLayoutEffect } from 'react';
import { useVibration } from '../hooks/useVibration';
import { useSwipe } from '../hooks/useSwipe';
import Controls from './Controls';
import PauseMenu from './PauseMenu';
import type { Position, Direction, MazeGrid, PlayerSettings, PlayerInventory, ShopItemKey, CompletionData, PlayerUpgrades } from '../types';
import { useAudio } from '../hooks/useAudio';
import { UPGRADES } from '../upgrades';

type AudioControls = ReturnType<typeof useAudio>;

interface GameScreenProps {
  onGameFinish: (stats: Pick<CompletionData, 'moveCount' | 'peekUsed' | 'wallHits' | 'teleporterUsed' | 'keyCollected'>) => void;
  onExitToMainMenu: () => void;
  onRestart: () => void;
  onExitToLevelSelect: () => void;
  onEndRun: () => void;
  isEndlessMode: boolean;
  depth: number;
  maze: MazeGrid;
  startPos: Position;
  endPos: Position;
  beaconPos?: Position;
  keyPos?: Position;
  doorPos?: Position;
  teleporters: {from: Position, to: Position}[];
  audioControls: AudioControls;
  settings: PlayerSettings;
  inventory: PlayerInventory;
  onItemUsed: (item: ShopItemKey) => void;
  totalFireflies: number;
  onFireflyUsed: () => void;
  isPaused: boolean;
  setIsPaused: (isPaused: boolean) => void;
  levelNumber: number;
  levelName: string | null;
  playerUpgrades: PlayerUpgrades;
}

// --- Icon Components ---
const PauseIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M10 9v6m4-6v6" /></svg>);
const HudFireflyIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-yellow-300" viewBox="0 0 20 20" fill="currentColor"><path d="M10 18a8 8 0 100-16 8 8 0 000 16z" /><path fillRule="evenodd" d="M7.707 5.293a1 1 0 010 1.414L5.414 9H14.5a1 1 0 110 2H5.414l2.293 2.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" transform="rotate(-45 10 10)" /></svg>);
const SpinnerIcon = () => (<svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>);


// --- Pathfinding Utility ---
const findShortestPath = (maze: MazeGrid, start: Position, end: Position): Position[] => {
    const queue: { pos: Position, path: Position[] }[] = [{ pos: start, path: [start] }];
    const visited = new Set<string>([`${start.x},${start.y}`]);
    
    while(queue.length > 0) {
        const { pos, path } = queue.shift()!;
        if(pos.x === end.x && pos.y === end.y) return path;

        const { x, y } = pos;
        const currentCell = maze[y][x];
        const neighbors: Position[] = [];

        if (!currentCell.walls.top) neighbors.push({ x, y: y-1 });
        if (!currentCell.walls.right) neighbors.push({ x: x+1, y });
        if (!currentCell.walls.bottom) neighbors.push({ x, y: y+1 });
        if (!currentCell.walls.left) neighbors.push({ x: x-1, y });
        
        // Add teleporter as a neighbor if it exists
        if(currentCell.teleporter) neighbors.push(currentCell.teleporter);

        for(const neighbor of neighbors) {
            const key = `${neighbor.x},${neighbor.y}`;
            if(!visited.has(key)) {
                visited.add(key);
                const newPath = [...path, neighbor];
                queue.push({ pos: neighbor, path: newPath });
            }
        }
    }
    return []; // Should not happen in a valid maze
};

const GameScreen: React.FC<GameScreenProps> = (props) => {
  const { onGameFinish, onExitToMainMenu, onRestart, onExitToLevelSelect, onEndRun, isEndlessMode, depth, maze, startPos, endPos, beaconPos, keyPos, doorPos, teleporters, audioControls, settings, inventory, onItemUsed, totalFireflies, onFireflyUsed, isPaused, setIsPaused, levelNumber, levelName, playerUpgrades } = props;

  const { playThud, playFootstep, playWin, playPeekSound, playMagicShoesSound, playTeleport, playBeaconFound, playClick, playKeyPickup, playDoorOpen, playDoorLocked, setupMagicChimeAmbience, setupKeyAmbience, setupDoorAmbience, setupNightAmbience, updateSpatialSound, exitAudioSource, keyAudioSource, doorAudioSource, resetAudio, pauseAudioContext, resumeAudioContext } = audioControls;
  const { vibrateWallHit } = useVibration();
  const [playerPos, setPlayerPos] = useState<Position>({ x: -1, y: -1 });

  const [isMapRevealed, setIsMapRevealed] = useState(false);
  const [peekCooldown, setPeekCooldown] = useState(false);
  const [peekUsed, setPeekUsed] = useState(false);
  const [teleporterUsed, setTeleporterUsed] = useState(false);
  const [keyCollected, setKeyCollected] = useState(false);
  const [doorOpen, setDoorOpen] = useState(false);
  const [moveCount, setMoveCount] = useState(0);
  const [wallHits, setWallHits] = useState(0);
  const [damageAbsorbed, setDamageAbsorbed] = useState(0);
  
  const [beaconFound, setBeaconFound] = useState(false);
  const [beaconPulseActive, setBeaconPulseActive] = useState(false);
  const [pathfinderPath, setPathfinderPath] = useState<Position[] | null>(null);

  const [activeMagicShoes, setActiveMagicShoes] = useState(0);
  const [currentFireflies, setCurrentFireflies] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const [viewBox, setViewBox] = useState('0 0 100 150');
  
  const MAZE_WIDTH = maze[0]?.length || 10;
  const MAZE_HEIGHT = maze.length || 15;
  
  const longerLookLevel = playerUpgrades.longerLook || 0;
  const MAP_REVEAL_DURATION = 1000 + (UPGRADES.longerLook.values[longerLookLevel] || 0) * 1000;
  const PEEK_COOLDOWN_DURATION = Math.max(1500, 3000 - longerLookLevel * 250);
  const kneePadsLevel = playerUpgrades.kneePads || 0;


  useLayoutEffect(() => { 
    const updateSize = () => { if(containerRef.current) { const { width, height } = containerRef.current.getBoundingClientRect(); const mazeAspectRatio = MAZE_WIDTH / MAZE_HEIGHT; const screenAspectRatio = width / height; const svgWidth = MAZE_WIDTH * 10; const svgHeight = MAZE_HEIGHT * 10; if (screenAspectRatio > mazeAspectRatio) { const scale = height / svgHeight; const scaledWidth = svgWidth * scale; setViewBox(`${(width - scaledWidth) / (2 * scale)} 0 ${svgWidth} ${svgHeight}`); } else { const scale = width / svgWidth; const scaledHeight = svgHeight * scale; setViewBox(`0 ${(height-scaledHeight) / (2*scale)} ${svgWidth} ${svgHeight}`); } } };
    window.addEventListener('resize', updateSize); updateSize(); return () => window.removeEventListener('resize', updateSize);
  }, [MAZE_WIDTH, MAZE_HEIGHT]);

  // This effect resets the game state ONLY when a new level is loaded (i.e., maze or startPos changes).
  useEffect(() => {
    resetAudio();
    setPlayerPos(startPos);
    setMoveCount(0);
    setPeekUsed(false);
    setTeleporterUsed(false);
    setKeyCollected(false);
    setDoorOpen(false);
    setWallHits(0);
    setDamageAbsorbed(0);
    setBeaconFound(false);
    setBeaconPulseActive(false);
    setCurrentFireflies(totalFireflies + (inventory.extraPeek || 0));
    setActiveMagicShoes(inventory.magicShoes || 0);
    if(inventory.extraPeek > 0) onItemUsed('extraPeek');
    
    setupNightAmbience();
    setupMagicChimeAmbience();
    if(keyPos) setupKeyAmbience();
    if(doorPos) setupDoorAmbience();

    return () => resetAudio();
  }, [maze, startPos]);


  useEffect(() => { if (playerPos.x === -1) return; updateSpatialSound(); }, [playerPos, endPos, updateSpatialSound, exitAudioSource]);
  useEffect(() => { if (playerPos.x === -1 || keyCollected) return; updateSpatialSound(); }, [playerPos, keyPos, updateSpatialSound, keyAudioSource, keyCollected]);
  useEffect(() => { if (playerPos.x === -1 || doorOpen) return; updateSpatialSound(); }, [playerPos, doorPos, updateSpatialSound, doorAudioSource, doorOpen]);
  
  useEffect(() => { isPaused ? pauseAudioContext() : resumeAudioContext(); }, [isPaused, pauseAudioContext, resumeAudioContext]);

  const handleSuccessfulMove = useCallback((newPos: Position, isTeleport = false) => {
    const newMoveCount = moveCount + 1;
    setMoveCount(newMoveCount);
    
    // Check for teleporter at the new position
    const destination = maze[newPos.y]?.[newPos.x]?.teleporter;
    if(destination && !isTeleport) { // prevent teleport loops within the same move
      playTeleport();
      setTeleporterUsed(true);
      setPlayerPos(destination);
      return; // Skip rest of the logic, as position will be updated again
    }

    playFootstep();
    setPlayerPos(newPos);

    if (beaconPos && !beaconFound && newPos.x === beaconPos.x && newPos.y === beaconPos.y) {
        setBeaconFound(true);
        playBeaconFound();
        setBeaconPulseActive(true);
        setTimeout(() => setBeaconPulseActive(false), 1000);
    }
    
    if (keyPos && !keyCollected && newPos.x === keyPos.x && newPos.y === keyPos.y) {
        setKeyCollected(true);
        playKeyPickup();
        if (keyAudioSource) {
            // The key audio source has a custom disconnect to stop its setTimeout loop
            if (typeof (keyAudioSource as any).disconnect === 'function') {
                (keyAudioSource as any).disconnect();
            } else if (keyAudioSource.source) {
                keyAudioSource.source.disconnect();
            }
        }
    }

    if (newPos.x === endPos.x && newPos.y === endPos.y) {
      playWin();
      onGameFinish({ moveCount: newMoveCount, peekUsed, wallHits, teleporterUsed, keyCollected });
    }
  }, [endPos, playFootstep, onGameFinish, playWin, moveCount, peekUsed, beaconPos, beaconFound, playBeaconFound, maze, playTeleport, wallHits, teleporterUsed, keyPos, keyCollected, playKeyPickup, keyAudioSource]);

  const movePlayer = useCallback((direction: Direction) => {
    if (isPaused || !maze.length || playerPos.x === -1 || isMapRevealed) return;

    const currentCell = maze[playerPos.y][playerPos.x];
    let newPos = { ...playerPos };
    let moved = false;
    let usedMagicShoes = false;

    const wallMap: Record<Direction, keyof typeof currentCell.walls> = { up: 'top', down: 'bottom', left: 'left', right: 'right' };
    const wallDirection = wallMap[direction];

    let isWall = currentCell.walls[wallDirection];
    const isDoor = !doorOpen && doorPos && ((playerPos.x === doorPos.x && playerPos.y === doorPos.y) || (direction === 'up' && playerPos.y -1 === doorPos.y && playerPos.x === doorPos.x) || (direction === 'down' && playerPos.y + 1 === doorPos.y && playerPos.x === doorPos.x) || (direction === 'left' && playerPos.x -1 === doorPos.x && playerPos.y === doorPos.y) || (direction === 'right' && playerPos.x + 1 === doorPos.x && playerPos.y === doorPos.y)  );


    if (isDoor) {
        if (keyCollected) {
            playDoorOpen();
            setDoorOpen(true);
            isWall = false; // Override wall state
            doorAudioSource?.source.disconnect();
        } else {
            playDoorLocked();
            vibrateWallHit(settings.vibration);
            return; // Don't move, don't count as a wall hit
        }
    }
    
    if (direction === 'up') { if (!isWall) {newPos.y--; moved = true;} else if (activeMagicShoes > 0) {newPos.y--; moved = true; usedMagicShoes=true;} } 
    else if (direction === 'down') { if (!isWall) {newPos.y++; moved = true;} else if (activeMagicShoes > 0) {newPos.y++; moved = true; usedMagicShoes=true;} }
    else if (direction === 'left') { if (!isWall) {newPos.x--; moved = true;} else if (activeMagicShoes > 0) {newPos.x--; moved = true; usedMagicShoes=true;} }
    else if (direction === 'right') { if (!isWall) {newPos.x++; moved = true;} else if (activeMagicShoes > 0) {newPos.x++; moved = true; usedMagicShoes=true;} }

    if (moved) {
        if(usedMagicShoes) {
            playMagicShoesSound();
            setActiveMagicShoes(g => g - 1);
            onItemUsed('magicShoes');
        }
        handleSuccessfulMove(newPos);
    } else {
      if (damageAbsorbed < kneePadsLevel) {
          setDamageAbsorbed(d => d + 1);
          playThud(); // still play a sound
      } else {
          setWallHits(wh => wh + 1);
          playThud();
          vibrateWallHit(settings.vibration);
      }
    }
  }, [isPaused, maze, playerPos, playThud, vibrateWallHit, handleSuccessfulMove, isMapRevealed, settings.vibration, activeMagicShoes, playMagicShoesSound, onItemUsed, keyCollected, doorPos, doorOpen, playDoorOpen, playDoorLocked, kneePadsLevel, damageAbsorbed, doorAudioSource]);
  
  const handlePeek = useCallback(() => {
    if (isPaused || peekCooldown || isMapRevealed || currentFireflies <= 0) return;
    onFireflyUsed(); setCurrentFireflies(f => f - 1); setPeekUsed(true); playPeekSound(); setPeekCooldown(true); setIsMapRevealed(true);
    setTimeout(() => setIsMapRevealed(false), MAP_REVEAL_DURATION);
    setTimeout(() => setPeekCooldown(false), PEEK_COOLDOWN_DURATION);
  }, [isPaused, peekCooldown, isMapRevealed, playPeekSound, currentFireflies, onFireflyUsed, MAP_REVEAL_DURATION, PEEK_COOLDOWN_DURATION]);

  const handleUsePathfinder = useCallback(() => {
    if (isPaused || inventory.friendlyWhisper <= 0 || pathfinderPath) return;
    playClick(); onItemUsed('friendlyWhisper'); const path = findShortestPath(maze, playerPos, endPos); setPathfinderPath(path.slice(0, 4));
    setTimeout(() => setPathfinderPath(null), 3000);
  }, [isPaused, inventory.friendlyWhisper, pathfinderPath, maze, playerPos, endPos, onItemUsed, playClick]);

  const swipeRef = useSwipe(movePlayer);
  const handlePauseToggle = () => { playClick(); setIsPaused(!isPaused); }

  const renderBeaconPulse = () => {
    if (!beaconPulseActive || playerPos.x === -1) return null; const angle = Math.atan2(endPos.y - playerPos.y, endPos.x - playerPos.x); const pulseLength = Math.min(MAZE_WIDTH, MAZE_HEIGHT); const endPulseX = playerPos.x * 10 + 5 + pulseLength * Math.cos(angle) * 10; const endPulseY = playerPos.y * 10 + 5 + pulseLength * Math.sin(angle) * 10; return ( <line x1={playerPos.x * 10 + 5} y1={playerPos.y * 10 + 5} x2={endPulseX} y2={endPulseY} stroke="var(--primary-accent)" strokeLinecap="round" style={{ animation: 'beacon-pulse 1s forwards' }} /> );
  };
  
  const renderPathfinder = () => {
    if (!pathfinderPath) return null;
    return <polyline points={pathfinderPath.map(p => `${p.x * 10 + 5},${p.y * 10 + 5}`).join(' ')} fill="none" stroke="var(--secondary-accent)" strokeWidth="0.8" strokeDasharray="1, 1" className="animate-fade-in" />
  }

  if (maze.length === 0 || playerPos.x === -1) return <div className="bg-bg-dark-space h-full w-full flex items-center justify-center text-white"><SpinnerIcon /></div>;
  
  return (
    <div ref={swipeRef} className="bg-black h-full w-full relative select-none flex flex-col" tabIndex={0} style={{ outline: 'none' }}>
      <div className={`absolute top-0 left-0 right-0 p-4 z-10 flex justify-between items-start gap-4 pointer-events-none ${isMapRevealed ? 'invisible' : ''}`}>
           <div className="flex flex-col gap-0 items-start pointer-events-auto">
               <p className="font-display text-lg text-text-primary uppercase">
                   {isEndlessMode ? 'ENDLESS ADVENTURE' : `AREA ${levelNumber}`}
                   <span className="text-text-secondary opacity-70 ml-2 normal-case">{levelName}</span>
               </p>
               <p className="font-display text-4xl text-white">MOVES: <span className="">{moveCount}</span></p>
           </div>
           
           <div className="flex items-start gap-3 pointer-events-auto">
                <div className="flex flex-col items-center text-center">
                    <HudFireflyIcon />
                    <span className="font-display text-2xl font-bold text-white -mt-1">{currentFireflies}</span>
                </div>
                <button onClick={handlePauseToggle} className="hud-button" aria-label="Pause Game">
                    <PauseIcon />
                </button>
            </div>
      </div>

      <div ref={containerRef} className="flex-grow relative w-full h-full pointer-events-none">
        <div className="absolute inset-0">
           <svg width="100%" height="100%" viewBox={viewBox} preserveAspectRatio="xMidYMid meet">
              <defs>
                <filter id="map-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="0.2" result="coloredBlur" /><feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
                <radialGradient id="teleporterGradient"><stop offset="0%" stopColor="#a855f7" /><stop offset="100%" stopColor="#6d28d9" /></radialGradient>
                <radialGradient id="keyGradient"><stop offset="0%" stopColor="#34d399" /><stop offset="100%" stopColor="#059669" /></radialGradient>
                <radialGradient id="doorGradient"><stop offset="0%" stopColor="#f87171" /><stop offset="100%" stopColor="#dc2626" /></radialGradient>
              </defs>
              {isMapRevealed && (
                <g className="animate-fade-in">
                  <g stroke="var(--secondary-accent)" strokeWidth={0.2 * (10 / MAZE_WIDTH)} strokeLinecap="round" filter="url(#map-glow)">
                    {maze.map((row, y) => row.map((cell, x) => (
                        <React.Fragment key={`${x}-${y}-full-map`}>
                          {cell.walls.top && <line x1={x * 10} y1={y * 10} x2={(x + 1) * 10} y2={y * 10} />}
                          {cell.walls.right && <line x1={(x + 1) * 10} y1={y * 10} x2={(x + 1) * 10} y2={(y + 1) * 10} />}
                          {cell.walls.bottom && <line x1={(x + 1) * 10} y1={(y + 1) * 10} x2={x * 10} y2={(y + 1) * 10} />}
                          {cell.walls.left && <line x1={x * 10} y1={(y + 1) * 10} x2={x * 10} y2={y * 10} />}
                        </React.Fragment>
                    )))}
                  </g>
                  {teleporters.map(({from}, index) => (<circle key={`tele-${index}`} cx={from.x * 10 + 5} cy={from.y * 10 + 5} r="2.5" fill="url(#teleporterGradient)" />))}
                  {keyPos && !keyCollected && <rect x={keyPos.x * 10 + 3.5} y={keyPos.y * 10 + 3.5} width="3" height="3" fill="url(#keyGradient)" />}
                  {doorPos && !doorOpen && <rect x={doorPos.x * 10 + 3.5} y={doorPos.y * 10 + 3.5} width="3" height="3" fill="url(#doorGradient)" />}
                  <rect x={playerPos.x * 10 + 2.5} y={playerPos.y * 10 + 2.5} width="5" height="5" fill="#4ade80" filter="url(#map-glow)" />
                  <rect x={endPos.x * 10 + 2.5} y={endPos.y * 10 + 2.5} width="5" height="5" fill="var(--danger)" filter="url(#map-glow)" />
                </g>
              )}
              {!isMapRevealed && renderBeaconPulse()}
              {!isMapRevealed && renderPathfinder()}
           </svg>
        </div>
      </div>

      <div className={`flex-shrink-0 flex justify-center items-center ${isMapRevealed ? 'invisible' : ''}`}>
        <Controls onMove={movePlayer} onPeek={handlePeek} peekCooldown={peekCooldown} totalFireflies={currentFireflies} />
      </div>

      {isPaused && ( <PauseMenu onResume={handlePauseToggle} onRestart={onRestart} onExitToLevelSelect={onExitToLevelSelect} onExitToMainMenu={onExitToMainMenu} playClick={playClick} isEndlessMode={isEndlessMode} onEndRun={onEndRun} /> )}
    </div>
  );
};

export default GameScreen;
