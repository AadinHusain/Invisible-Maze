
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useVibration } from '../hooks/useVibration';
import { useSwipe } from '../hooks/useSwipe';
import Controls from './Controls';
import type { Position, Direction, MazeGrid, PlayerSettings } from '../types';
import { useAudio } from '../hooks/useAudio';

type AudioControls = ReturnType<typeof useAudio>;

interface TutorialScreenProps {
  onExitToMainMenu: () => void;
  audioControls: AudioControls;
  settings: PlayerSettings;
}

// A custom-designed 5x4 maze for the tutorial
const width = 5;
const height = 4;
const grid: MazeGrid = Array.from({ length: height }, (_, y) =>
  Array.from({ length: width }, (_, x) => ({
    x, y,
    walls: { top: true, right: true, bottom: true, left: true },
    visited: true,
  }))
);

// --- Path Carving ---
// Main path: (0,0) -> (1,0) v (1,1) -> (2,1) v (2,2) -> (3,2) v (3,3) -> (4,3) END
grid[0][0].walls.right = false; grid[0][1].walls.left = false;
grid[0][1].walls.bottom = false; grid[1][1].walls.top = false;

// NOTE: The path right from (1,1) is intentionally blocked for the Magic Shoes tutorial step.
grid[1][1].walls.right = true; grid[1][2].walls.left = true; 

grid[1][2].walls.bottom = false; grid[2][2].walls.top = false;
grid[2][2].walls.right = false; grid[2][3].walls.left = false;
grid[2][3].walls.bottom = false; grid[3][3].walls.top = false;
grid[3][3].walls.right = false; grid[3][4].walls.left = false;
// Dead end for wall-hit tutorial
grid[0][1].walls.right = true; grid[0][2].walls.left = true;
// Path from (1,1) to beacon
grid[1][1].walls.bottom = false; grid[2][1].walls.top = false;
grid[2][1].walls.bottom = false; grid[3][1].walls.top = false;

const TUTORIAL_START_POS = { x: 0, y: 0 };
const TUTORIAL_END_POS = { x: 4, y: 3 };
const TUTORIAL_BEACON_POS = { x: 1, y: 3 };

const MAP_REVEAL_DURATION = 2000;

type AdvanceCondition = 
    | { type: 'move', x: number, y: number }
    | { type: 'wall' }
    | { type: 'peek' }
    | { type: 'magic_shoes' }
    | { type: 'win' }
    | { type: 'auto', delay: number }
    | { type: 'none' };

const TUTORIAL_STEPS: { title: string, description: string, highlight: Direction | 'peek' | null, advanceOn: AdvanceCondition }[] = [
    { title: "Let's Practice!", description: "Use the controls or swipe to move around. Let's start by moving to the right.", highlight: 'right', advanceOn: { type: 'move', x: 1, y: 0 } },
    { title: "Bumping into things", description: "You can't see the walls, but you'll hear a 'bump' if you hit one. Try moving right again.", highlight: 'right', advanceOn: { type: 'wall' } },
    { title: "The Music Box", description: "Good job! The sound of a magic music box marks the exit. The sound gets louder as you get closer. Follow it down.", highlight: 'down', advanceOn: { type: 'move', x: 1, y: 1 } },
    { title: "Taking a Peek", description: "If you get lost, you can use a firefly to take a quick Peek! Tap the center button now.", highlight: 'peek', advanceOn: { type: 'peek' } },
    { title: "Magic Shoes", description: "Oh no, the path is blocked! Here are some Magic Shoes. Use them by moving right to walk right through the wall.", highlight: 'right', advanceOn: { type: 'magic_shoes' } },
    { title: "Whispering Stones", description: "In trickier places, you might find Whispering Stones. One just appeared on your old path. Go find it!", highlight: null, advanceOn: { type: 'move', x: 1, y: 3 } },
    { title: "Listen Closely...", description: "Great! Finding a stone sends a little chime toward the exit. Listen!", highlight: null, advanceOn: { type: 'auto', delay: 2500 } },
    { title: "Almost There!", description: "You've learned all the basics! Now just find your way to the music box at the end.", highlight: null, advanceOn: { type: 'win' } },
    { title: "Practice Complete!", description: "Hooray! You're ready for a real adventure. Good luck out there, explorer!", highlight: null, advanceOn: { type: 'none' } }
];

const BackIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
    </svg>
);


const TutorialScreen: React.FC<TutorialScreenProps> = ({ onExitToMainMenu, audioControls, settings }) => {
    const { playThud, playFootstep, playWin, playPeekSound, playMagicShoesSound, playBeaconFound, playClick, setupMagicChimeAmbience, updateSpatialSound, exitAudioSource, resetAudio, setupNightAmbience } = audioControls;
    const { vibrateWallHit } = useVibration();
    
    const [step, setStep] = useState(0);
    const [playerPos, setPlayerPos] = useState(TUTORIAL_START_POS);
    const [isMapRevealed, setIsMapRevealed] = useState(false);
    const [fireflies, setFireflies] = useState(0);
    const [magicShoes, setMagicShoes] = useState(0);
    const [beaconFound, setBeaconFound] = useState(false);
    const [beaconPulseActive, setBeaconPulseActive] = useState(false);

    const currentStep = useMemo(() => TUTORIAL_STEPS[step], [step]);

    useEffect(() => {
        resetAudio();
        setupNightAmbience();
        setupMagicChimeAmbience();
        return () => resetAudio();
    }, [resetAudio, setupMagicChimeAmbience, setupNightAmbience]);

    useEffect(() => {
        updateSpatialSound();
    }, [playerPos, exitAudioSource, updateSpatialSound]);

    const advanceStep = useCallback(() => setStep(s => Math.min(s + 1, TUTORIAL_STEPS.length - 1)), []);

    useEffect(() => {
        const { advanceOn } = currentStep;
        if (advanceOn.type === 'auto') {
            const timer = setTimeout(advanceStep, advanceOn.delay);
            return () => clearTimeout(timer);
        }
    }, [currentStep, advanceStep]);
    
    const checkStepCompletion = useCallback((action: 'move' | 'wall' | 'peek' | 'win' | 'magic_shoes', newPos?: Position) => {
        const { advanceOn } = currentStep;
        if (advanceOn.type === 'move' && action === 'move' && newPos?.x === advanceOn.x && newPos?.y === advanceOn.y) {
            advanceStep();
        } else if (advanceOn.type === action) {
            advanceStep();
        }
    }, [currentStep, advanceStep]);

    const movePlayer = useCallback((direction: Direction) => {
        if (isMapRevealed) return;
        const currentCell = grid[playerPos.y][playerPos.x];
        let newPos = { ...playerPos };
        let moved = false;
        let usedMagicShoes = false;

        if (direction === 'up') { if (!currentCell.walls.top) {newPos.y--; moved = true;} else if (magicShoes > 0) {newPos.y--; moved = true; usedMagicShoes=true;} }
        else if (direction === 'down') { if (!currentCell.walls.bottom) {newPos.y++; moved = true;} else if (magicShoes > 0) {newPos.y++; moved = true; usedMagicShoes=true;} }
        else if (direction === 'left') { if (!currentCell.walls.left) {newPos.x--; moved = true;} else if (magicShoes > 0) {newPos.x--; moved = true; usedMagicShoes=true;} }
        else if (direction === 'right') { if (!currentCell.walls.right) {newPos.x++; moved = true;} else if (magicShoes > 0) {newPos.x++; moved = true; usedMagicShoes=true;} }

        if (moved) {
            if (usedMagicShoes) {
                setMagicShoes(g => g - 1);
                playMagicShoesSound();
                checkStepCompletion('magic_shoes', newPos);
            }

            playFootstep();
            setPlayerPos(newPos);
            
            if (newPos.x === TUTORIAL_BEACON_POS.x && newPos.y === TUTORIAL_BEACON_POS.y && !beaconFound) {
                setBeaconFound(true);
                playBeaconFound();
                setBeaconPulseActive(true);
                setTimeout(() => setBeaconPulseActive(false), 1000);
            }

            if (newPos.x === TUTORIAL_END_POS.x && newPos.y === TUTORIAL_END_POS.y) {
                playWin();
                checkStepCompletion('win');
            } else {
                if (!usedMagicShoes) {
                    checkStepCompletion('move', newPos);
                }
            }
        } else {
            playThud();
            vibrateWallHit(settings.vibration);
            checkStepCompletion('wall');
        }
    }, [playerPos, isMapRevealed, playFootstep, playThud, vibrateWallHit, playWin, beaconFound, playBeaconFound, checkStepCompletion, settings.vibration, magicShoes, playMagicShoesSound]);

    const handlePeek = useCallback(() => {
        if (isMapRevealed || fireflies <= 0) return;
        setFireflies(f => f - 1);
        playPeekSound();
        setIsMapRevealed(true);
        checkStepCompletion('peek');
        setTimeout(() => setIsMapRevealed(false), MAP_REVEAL_DURATION);
    }, [isMapRevealed, fireflies, playPeekSound, checkStepCompletion]);
    
    useEffect(() => {
        if (currentStep.advanceOn.type === 'peek') setFireflies(1);
        if (currentStep.advanceOn.type === 'magic_shoes') setMagicShoes(1);
    }, [currentStep]);

    const swipeRef = useSwipe(movePlayer);

    const renderBeaconPulse = () => {
      if (!beaconPulseActive) return null;
      const angle = Math.atan2(TUTORIAL_END_POS.y - playerPos.y, TUTORIAL_END_POS.x - playerPos.x);
      return (
          <line
              x1={playerPos.x + 0.5} y1={playerPos.y + 0.5}
              x2={playerPos.x + 0.5 + 10 * Math.cos(angle)}
              y2={playerPos.y + 0.5 + 10 * Math.sin(angle)}
              stroke="var(--primary-accent)" strokeWidth="0.2" strokeLinecap="round"
              style={{ animation: 'beacon-pulse 1s forwards' }}
          />
      );
    };

    return (
        <div ref={swipeRef} className="bg-black h-full w-full relative select-none flex flex-col justify-between" tabIndex={0}>
            <button
                onClick={() => { playClick(); onExitToMainMenu(); }}
                className="tertiary-button !absolute top-4 left-4 !w-14 !h-14 !p-0 flex items-center justify-center z-20"
                aria-label="Exit Tutorial"
            >
                <BackIcon />
            </button>
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center p-4">
                <svg viewBox={`-1 -1 ${width+2} ${height+2}`} className="max-w-full max-h-full">
                    {isMapRevealed && (
                        <g className="animate-fade-in">
                           <g stroke="var(--secondary-accent)" strokeWidth="0.08" strokeLinecap="round">
                                {grid.flat().map((cell) => (
                                    <React.Fragment key={`${cell.x}-${cell.y}-map`}>
                                        {cell.walls.top && <line x1={cell.x} y1={cell.y} x2={cell.x + 1} y2={cell.y} />}
                                        {cell.walls.right && <line x1={cell.x + 1} y1={cell.y} x2={cell.x + 1} y2={cell.y + 1} />}
                                        {cell.walls.bottom && <line x1={cell.x + 1} y1={cell.y + 1} x2={cell.x} y2={cell.y + 1} />}
                                        {cell.walls.left && <line x1={cell.x} y1={cell.y + 1} x2={cell.x} y2={cell.y} />}
                                    </React.Fragment>
                                ))}
                            </g>
                            <rect x={playerPos.x + 0.25} y={playerPos.y + 0.25} width="0.5" height="0.5" fill="#4ade80" />
                            <rect x={TUTORIAL_END_POS.x + 0.25} y={TUTORIAL_END_POS.y + 0.25} width="0.5" height="0.5" fill="var(--danger)" />
                        </g>
                    )}
                    {step >= 5 && !beaconFound && (
                        <circle cx={TUTORIAL_BEACON_POS.x + 0.5} cy={TUTORIAL_BEACON_POS.y + 0.5} r="0.25" fill="var(--primary-accent)" opacity="0.5" />
                    )}
                    {renderBeaconPulse()}
                </svg>
            </div>
            
            <div className="w-full p-4 flex justify-center mt-20 sm:mt-24">
                <div className="glass-panel p-4 pt-4 w-full max-w-md">
                     <h1 className="panel-header absolute top-0 left-0 right-0 rounded-t-xl !rounded-b-none !text-2xl">{currentStep.title}</h1>
                    <p className="font-display text-lg text-text-secondary mt-10 min-h-[4rem] text-center">{currentStep.description}</p>
                </div>
            </div>

            <div className="flex-grow flex flex-col items-center justify-end pb-4">
                {currentStep.advanceOn.type !== 'none' ? (
                    <Controls onMove={movePlayer} onPeek={handlePeek} peekCooldown={isMapRevealed} totalFireflies={fireflies} highlight={currentStep.highlight} />
                ) : (
                    <div className="w-full max-w-sm px-4">
                        <button
                            onClick={() => { playClick(); onExitToMainMenu(); }}
                            className="primary-button w-full"
                        >
                            Go to Main Menu
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TutorialScreen;
