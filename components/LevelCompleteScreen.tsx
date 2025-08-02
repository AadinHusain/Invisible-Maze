import React from 'react';
import type { Achievement } from '../types';

interface LevelCompleteScreenProps {
  levelNumber: number;
  starsEarned: number;
  moveCount: number;
  peekUsed: boolean;
  moveLimit: number;
  onNextLevel: () => void;
  onReplay: () => void;
  onGoHome: () => void;
  isLastLevel: boolean;
  firefliesEarned: number;
  newlyUnlocked: Achievement[];
  playClick: () => void;
}

const StarIcon: React.FC<{ filled: boolean, className?: string, style?: React.CSSProperties }> = ({ filled, className, style }) => (
    <svg 
        xmlns="http://www.w3.org/2000/svg" 
        className={`drop-shadow-lg transition-all duration-500 ${filled ? 'text-yellow-400' : 'text-slate-600'} ${className}`}
        viewBox="0 0 20 20" 
        fill="currentColor"
        style={style}
    >
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8-2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
);

const FireflyIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className || "w-10 h-10 text-yellow-300"} viewBox="0 0 20 20" fill="currentColor">
       <path d="M10 18a8 8 0 100-16 8 8 0 000 16z" />
       <path fillRule="evenodd" d="M7.707 5.293a1 1 0 010 1.414L5.414 9H14.5a1 1 0 110 2H5.414l2.293 2.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" transform="rotate(-45 10 10)" />
    </svg>
);

const CheckmarkIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-[var(--success-accent)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
);

const XIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-[var(--danger)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
);

const TrophyIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" 
      className={className || "w-5 h-5 text-yellow-400"} 
      fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M9 6h6M9 18h6" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 9H9a3 3 0 00-3 3v1.5a1.5 1.5 0 001.5 1.5h6A1.5 1.5 0 0018 13.5V12a3 3 0 00-3-3z" />
    </svg>
);

const LevelCompleteScreen: React.FC<LevelCompleteScreenProps> = ({ levelNumber, starsEarned, moveCount, peekUsed, moveLimit, onNextLevel, onReplay, onGoHome, isLastLevel, firefliesEarned, newlyUnlocked, playClick }) => {
    return (
        <div className="flex flex-col items-center justify-center h-full p-4 text-center overflow-auto">
             <div className="animate-slide-in-up w-full max-w-xs sm:max-w-sm">
                <div className="glass-panel p-6 pt-2">
                    <h1 className="panel-header -mx-6 mb-4">Area {levelNumber} Complete!</h1>
                    
                    <div className="flex items-center justify-center space-x-0 my-4">
                        {[...Array(3)].map((_, i) => (
                           <StarIcon key={i} filled={starsEarned > i} className="w-20 h-20" style={{ filter: `drop-shadow(0 0 ${starsEarned > i ? '12px' : '0px'} #facc15)`, transform: `scale(${starsEarned > i ? 1 : 0.8}) rotate(${(i-1) * 15}deg)`, transition: 'all 0.5s ease-out', transitionDelay: `${i * 150}ms`, opacity: starsEarned > i ? 1 : 0.4 }} />
                        ))}
                    </div>

                    <div className="bg-black/20 text-left p-4 space-y-3 my-6 font-display text-slate-200 text-xl rounded-md border border-[var(--panel-border)]">
                        <div className="flex justify-between items-center">
                            <span>Target: {moveLimit} moves</span>
                            {moveCount <= moveLimit ? <CheckmarkIcon /> : <span className="font-bold text-[var(--danger)]">{moveCount} moves</span>}
                        </div>
                         <div className="flex justify-between items-center">
                            <span>No Peeking</span>
                            {!peekUsed ? <CheckmarkIcon /> : <XIcon />}
                        </div>
                    </div>
                    
                    {newlyUnlocked.length > 0 && (
                        <div className="my-6 text-center animate-fade-in" style={{animationDelay: '400ms'}}>
                            <h2 className="font-display text-2xl text-yellow-200 tracking-wider">New Stickers!</h2>
                            <div className="mt-2 space-y-2 bg-black/20 p-3 rounded-md border border-[var(--panel-border)]">
                                {newlyUnlocked.map(ach => (
                                    <div key={ach.id} className="flex items-center gap-2 text-left">
                                        <TrophyIcon className="w-6 h-6" />
                                        <span className="font-display text-lg text-white">{ach.name}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                     <div className="my-6 text-center animate-fade-in" style={{animationDelay: '600ms'}}>
                        <h2 className="font-display text-2xl text-yellow-200 tracking-wider">REWARD</h2>
                        <div className="flex items-center justify-center gap-3 mt-2">
                            <FireflyIcon />
                            <span className="font-display text-4xl text-white">+{firefliesEarned}</span>
                        </div>
                    </div>

                    <div className="flex flex-col gap-4 mt-8 animate-fade-in" style={{animationDelay: '800ms'}}>
                       {!isLastLevel ? (
                             <button onClick={() => { playClick(); onNextLevel(); }} className="primary-button">Next Area</button>
                       ) : (
                            <button onClick={() => { playClick(); onGoHome(); }} className="primary-button">Back to Areas</button>
                       )}
                        <button onClick={() => { playClick(); onGoHome(); }} className="secondary-button">Select Area</button>
                        <button onClick={() => { playClick(); onReplay(); }} className="tertiary-button">Replay</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LevelCompleteScreen;