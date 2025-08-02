import React, { useMemo } from 'react';
import { levelsByDifficulty } from '../levels';
import type { PlayerProgress, Difficulty } from '../types';

interface LevelSelectScreenProps {
  difficulty: Difficulty;
  playerProgress: { [levelNumber: number]: number };
  onSelectLevel: (level: number) => void;
  onBack: () => void;
  playClick: () => void;
  totalFireflies: number;
}

const BackIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
    </svg>
);

const LockIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={`${className || 'h-6 w-6'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
    </svg>
);

const FireflyIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-yellow-300" viewBox="0 0 20 20" fill="currentColor">
       <path d="M10 18a8 8 0 100-16 8 8 0 000 16z" />
       <path fillRule="evenodd" d="M7.707 5.293a1 1 0 010 1.414L5.414 9H14.5a1 1 0 110 2H5.414l2.293 2.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" transform="rotate(-45 10 10)" />
    </svg>
);

const FirefliesDisplay: React.FC<{ count: number; className?: string; }> = ({ count, className }) => {
  return (
    <div className={`flex items-center gap-2 bg-[rgba(13,12,29,0.7)] backdrop-blur-sm rounded-full py-1.5 px-3 border border-[var(--panel-border)] ${className}`}>
        <FireflyIcon />
        <span className="font-display text-lg text-white tracking-wider pt-1">{count}</span>
    </div>
  );
};

const StarRating: React.FC<{ count: number }> = ({ count }) => (
    <div className="flex items-center gap-1.5">
        {[...Array(3)].map((_, i) => (
            <svg key={i} className={`w-5 h-5 transition-colors duration-300 ${i < count ? 'text-yellow-400' : 'text-slate-600'}`} viewBox="0 0 20 20" fill="currentColor">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8-2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
        ))}
    </div>
);

const LevelSelectScreen: React.FC<LevelSelectScreenProps> = ({ difficulty, playerProgress, onSelectLevel, onBack, playClick, totalFireflies }) => {
  const levels = levelsByDifficulty[difficulty];

  const highestCompletedLevel = useMemo(() => {
    const completedLevels = Object.keys(playerProgress).map(Number).filter(level => playerProgress[level] > 0);
    return completedLevels.length > 0 ? Math.max(...completedLevels) : 0;
  }, [playerProgress]);
  
  const nextLevelToPlay = highestCompletedLevel + 1;

  return (
    <div className="flex flex-col h-full text-text-primary p-6">
        <header className="absolute top-4 left-4 right-4 z-10 flex justify-between items-center">
             <button onClick={() => { playClick(); onBack(); }} className="tertiary-button !w-14 !h-14 !p-0 flex items-center justify-center"><BackIcon /></button>
            <FirefliesDisplay count={totalFireflies} />
        </header>

        <main className="flex flex-col items-center justify-start text-center w-full flex-grow overflow-hidden pt-12 sm:pt-16">
            <div className="animate-slide-in-up flex-shrink-0" style={{ animationDelay: '100ms' }}>
                 <h1 className="main-title capitalize" style={{fontSize: 'clamp(2.2rem, 10vw, 3.5rem)'}}>{difficulty} World</h1>
            </div>

            <div className="w-full max-w-sm space-y-3 mt-8 overflow-y-auto pr-2 pb-6 flex-grow">
               {levels.map((level, index) => {
                   const isLocked = level.level > nextLevelToPlay;
                   const stars = playerProgress[level.level] || 0;
                   const delay = 300 + index * 30;

                   return (
                    <div key={level.level} className="animate-slide-in-up" style={{ animationDelay: `${delay}ms` }}>
                        <button
                            onClick={() => {playClick(); onSelectLevel(level.level);}}
                            disabled={isLocked}
                            className="primary-button !text-xl !py-3 w-full flex justify-between items-center"
                        >
                            <span className="capitalize">Area {level.level}</span>
                            {isLocked ? (
                                <div className="flex items-center gap-2 font-display text-sm font-normal normal-case opacity-80">
                                    <LockIcon className="w-5 h-5" />
                                    <span>Locked</span>
                                </div>
                            ) : (
                                <StarRating count={stars} />
                            )}
                        </button>
                    </div>
                   );
               })}
            </div>
        </main>
    </div>
  );
};

export default LevelSelectScreen;