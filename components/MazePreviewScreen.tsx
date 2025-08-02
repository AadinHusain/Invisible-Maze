import React, { useLayoutEffect, useState, useRef } from 'react';
import type { MazeGrid, Position } from '../types';

interface MazePreviewScreenProps {
  maze: MazeGrid;
  startPos: Position;
  endPos: Position;
  keyPos?: Position;
  doorPos?: Position;
  teleporters: {from: Position, to: Position}[];
  onStart: () => void;
  onBack: () => void;
  levelName: string | null;
  lore: string | null;
  levelNumber: number;
  playClick: () => void;
}

const BackIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
    </svg>
)

const StartMarker = ({ x, y }: Position) => (
    <g transform={`translate(${x * 10 + 5} ${y * 10 + 5})`}>
        <circle cx="0" cy="0" r="1.8" fill="#4ade80" filter="url(#glow-start)" />
        <circle cx="0" cy="0" r="2.5" fill="none" stroke="#fff" strokeWidth="0.2" opacity="0.8">
            <animate attributeName="r" values="2;3;2" dur="1.8s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.8;0;0.8" dur="1.8s" repeatCount="indefinite" />
        </circle>
    </g>
);

const EndMarker = ({ x, y }: Position) => (
    <g transform={`translate(${x * 10 + 5} ${y * 10 + 5})`}>
        <circle cx="0" cy="0" r="1.8" fill="var(--danger)" filter="url(#glow-end)" />
         <circle cx="0" cy="0" r="2.5" fill="none" stroke="var(--danger)" strokeWidth="0.3" opacity="1">
            <animate attributeName="stroke-dasharray" values="0 15; 15 0" dur="1.5s" repeatCount="indefinite" />
        </circle>
    </g>
);

const TeleporterMarker = ({x, y}: Position) => (
    <g transform={`translate(${x*10+5} ${y*10+5})`}>
        <circle cx="0" cy="0" r="2" fill="url(#teleporterGradient)" filter="url(#glow-teleporter)" />
        <circle cx="0" cy="0" r="2" fill="none" stroke="#fff" strokeWidth="0.2" opacity="0.7">
            <animateTransform attributeName="transform" type="rotate" from="0 0 0" to="360 0 0" dur="2s" repeatCount="indefinite" />
        </circle>
    </g>
);

const KeyMarker = ({ x, y }: Position) => (
    <g transform={`translate(${x * 10 + 5} ${y * 10 + 5})`} filter="url(#glow-key)">
        <rect x="-1.5" y="-1.5" width="3" height="3" fill="var(--secondary-accent)" />
    </g>
);

const DoorMarker = ({ x, y }: Position) => (
     <g transform={`translate(${x * 10 + 5} ${y * 10 + 5})`} filter="url(#glow-door)">
        <rect x="-2" y="-2" width="4" height="4" fill="none" stroke="var(--danger)" strokeWidth="0.8" />
        <line x1="-2" y1="-2" x2="2" y2="2" stroke="var(--danger)" strokeWidth="0.8" />
    </g>
);


const MazePreviewScreen: React.FC<MazePreviewScreenProps> = ({ maze, startPos, endPos, keyPos, doorPos, teleporters, onStart, onBack, levelName, lore, levelNumber, playClick }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [viewBox, setViewBox] = useState('0 0 100 150');

  const MAZE_WIDTH = maze[0].length;
  const MAZE_HEIGHT = maze.length;
  
  useLayoutEffect(() => {
    const updateSize = () => {
      if(containerRef.current) {
        const { width, height } = containerRef.current.getBoundingClientRect();
        const mazeAspectRatio = MAZE_WIDTH / MAZE_HEIGHT;
        const screenAspectRatio = width / height;
        
        const svgWidth = MAZE_WIDTH * 10;
        const svgHeight = MAZE_HEIGHT * 10;

        if (screenAspectRatio > mazeAspectRatio) {
            const scale = height / svgHeight;
            const scaledWidth = svgWidth * scale;
            setViewBox(`${(width - scaledWidth) / (2 * scale) -5} -5 ${svgWidth+10} ${svgHeight+10}`);
        } else {
            const scale = width / svgWidth;
            const scaledHeight = svgHeight * scale;
            setViewBox(`-5 ${(height-scaledHeight) / (2*scale) -5} ${svgWidth+10} ${svgHeight+10}`);
        }
      }
    };
    window.addEventListener('resize', updateSize);
    updateSize();
    return () => window.removeEventListener('resize', updateSize);
  }, [MAZE_WIDTH, MAZE_HEIGHT]);

  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
       <button
            onClick={() => { playClick(); onBack(); }}
            aria-label="Back to level selection"
            className="tertiary-button !absolute top-4 left-4 !w-14 !h-14 !p-0 flex items-center justify-center z-20"
        >
          <BackIcon />
        </button>

      <main className="flex-grow min-h-0 w-full flex flex-col items-center justify-center p-4 sm:p-6 overflow-y-auto animate-slide-in-up">
        <div className="w-full max-w-2xl">
            <div className="glass-panel w-full p-4 pt-4 sm:p-6 sm:pt-6 relative">
                <div className="panel-header absolute top-0 left-0 right-0 rounded-t-xl !rounded-b-none flex flex-col items-center !py-1">
                    <span className="text-sm opacity-80 -mb-1">Area {levelNumber}</span>
                    <div className="text-2xl sm:text-3xl h-8 flex items-center pt-2">
                        {levelName}
                    </div>
                </div>
                
                <div className="mt-16 sm:mt-20">
                    <div ref={containerRef} className="w-full aspect-[4/5] bg-black/30 rounded-lg border-2 border-[var(--panel-border)] p-1 sm:p-2 shadow-inner">
                       <svg
                        viewBox={viewBox}
                        preserveAspectRatio="xMidYMid meet"
                        className="w-full h-full"
                      >
                        <defs>
                          <filter id="glow-start"><feGaussianBlur stdDeviation="1" result="coloredBlur" in="SourceGraphic"/><feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
                          <filter id="glow-end"><feGaussianBlur stdDeviation="1" result="coloredBlur" in="SourceGraphic"/><feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
                          <filter id="glow-teleporter"><feGaussianBlur stdDeviation="1" result="coloredBlur" in="SourceGraphic"/><feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
                          <filter id="glow-key"><feGaussianBlur stdDeviation="0.8" result="coloredBlur" in="SourceGraphic"/><feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
                          <filter id="glow-door"><feGaussianBlur stdDeviation="0.8" result="coloredBlur" in="SourceGraphic"/><feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
                          <radialGradient id="teleporterGradient"><stop offset="0%" stopColor="#a855f7" /><stop offset="100%" stopColor="#6d28d9" /></radialGradient>
                        </defs>
                        <g fill="none" stroke="var(--secondary-accent)" strokeOpacity="0.3" strokeWidth={0.5} strokeLinecap="round">
                          {maze.map((row, y) =>
                            row.map((cell, x) => (
                              <React.Fragment key={`${x}-${y}`}>
                                {cell.walls.top && <line x1={x*10} y1={y*10} x2={(x + 1)*10} y2={y*10} />}
                                {cell.walls.right && <line x1={(x + 1)*10} y1={y*10} x2={(x + 1)*10} y2={(y + 1)*10} />}
                                {cell.walls.bottom && <line x1={(x + 1)*10} y1={(y + 1)*10} x2={x*10} y2={(y + 1)*10} />}
                                {cell.walls.left && <line x1={x*10} y1={(y + 1)*10} x2={x*10} y2={y*10} />}
                              </React.Fragment>
                            ))
                          )}
                        </g>
                        {teleporters.map(({from, to}, i) => (
                            <React.Fragment key={`tele-${i}`}>
                                <TeleporterMarker x={from.x} y={from.y} />
                                <TeleporterMarker x={to.x} y={to.y} />
                            </React.Fragment>
                        ))}
                        {keyPos && <KeyMarker x={keyPos.x} y={keyPos.y} />}
                        {doorPos && <DoorMarker x={doorPos.x} y={doorPos.y} />}
                        <StartMarker x={startPos.x} y={startPos.y} />
                        <EndMarker x={endPos.x} y={endPos.y} />
                      </svg>
                    </div>

                    <div className="mt-4 p-3 bg-black/20 rounded-lg border border-[var(--panel-border)] min-h-[6rem]">
                         <h3 className="font-display text-xl text-[var(--secondary-accent)]">My Journal</h3>
                         <p className="font-display text-lg text-text-secondary italic mt-1">
                            {lore}
                         </p>
                    </div>
                </div>
            </div>
        </div>
      </main>
      <footer className="w-full max-w-sm mx-auto p-4 animate-slide-in-up flex-shrink-0" style={{animationDelay: '200ms'}}>
        <button
          onClick={() => { playClick(); onStart(); }}
          className="secondary-button !text-2xl sm:!text-3xl w-full"
        >
          Let's Go!
        </button>
      </footer>
    </div>
  );
};

export default MazePreviewScreen;