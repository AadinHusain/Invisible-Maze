import React from 'react';
import type { Direction } from '../types';

interface ControlsProps {
  onMove: (direction: Direction) => void;
  onPeek: () => void;
  peekCooldown: boolean;
  totalFireflies: number;
  highlight?: Direction | 'peek' | null;
}

// Increased icon size for better visibility on new button style
const ArrowUpIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-7/12 h-7/12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
  </svg>
);

const ArrowDownIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-7/12 h-7/12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
  </svg>
);

const ArrowLeftIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-7/12 h-7/12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
  </svg>
);

const ArrowRightIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-7/12 h-7/12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
  </svg>
);

const PeekIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-7/12 h-7/12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
);

const ControlButton: React.FC<{ onClick: () => void; children: React.ReactNode; className?: string, 'aria-label': string }> = ({ onClick, children, className, ...props }) => (
  <button
    onClick={onClick}
    className={`d-pad-button ${className}`}
    {...props}
  >
    {children}
  </button>
);

const Controls: React.FC<ControlsProps> = ({ onMove, onPeek, peekCooldown, totalFireflies, highlight }) => {
  const hasFireflies = totalFireflies > 0;
  return (
    <div className="w-[min(65vw,40vh)] h-[min(65vw,40vh)] max-w-[300px] max-h-[300px] mb-4">
        <div className="grid grid-cols-3 grid-rows-3 gap-3 w-full h-full">
             <div className="col-start-2 row-start-1">
                <ControlButton onClick={() => onMove('up')} aria-label="Move up" className={highlight === 'up' ? 'highlight-control' : ''}><ArrowUpIcon /></ControlButton>
            </div>
            <div className="col-start-1 row-start-2">
                <ControlButton onClick={() => onMove('left')} aria-label="Move left" className={highlight === 'left' ? 'highlight-control' : ''}><ArrowLeftIcon /></ControlButton>
            </div>
            <div className="col-start-2 row-start-2">
                 <button
                    onClick={onPeek}
                    disabled={peekCooldown || !hasFireflies}
                    aria-label="Use Peek"
                    className={`peek-button ${highlight === 'peek' ? 'highlight-control' : ''}`}
                >
                    {peekCooldown && <div className="absolute inset-0 rounded-full bg-yellow-900/70" />}
                    <PeekIcon />
                </button>
            </div>
            <div className="col-start-3 row-start-2">
                 <ControlButton onClick={() => onMove('right')} aria-label="Move right" className={highlight === 'right' ? 'highlight-control' : ''}><ArrowRightIcon /></ControlButton>
            </div>
            <div className="col-start-2 row-start-3">
                 <ControlButton onClick={() => onMove('down')} aria-label="Move down" className={highlight === 'down' ? 'highlight-control' : ''}><ArrowDownIcon /></ControlButton>
            </div>
        </div>
    </div>
  );
};

export default Controls;