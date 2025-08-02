import React, { useMemo, useState } from 'react';
import type { PlayerProgress, Difficulty } from '../types';
import { levelsByDifficulty } from '../levels';

interface DifficultySelectScreenProps {
  playerProgress: PlayerProgress;
  onSelectDifficulty: (difficulty: Difficulty) => void;
  onStartTutorial: () => void;
  onStartEndlessRun: () => void;
  playClick: () => void;
  totalFireflies: number;
  isDailyRewardAvailable: boolean;
  onClaimDailyReward: () => void;
  onBack: () => void;
}

const StarIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={`${className || 'h-5 w-5'} text-yellow-400`} viewBox="0 0 20 20" fill="currentColor">
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8-2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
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

const LockIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={`${className || 'h-6 w-6'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
    </svg>
);

const GiftIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor">
      <path fillRule="evenodd" d="M5 5a3 3 0 013-3h4a3 3 0 013 3v1h-2.155a4.032 4.032 0 00-1.238-.838A4.002 4.002 0 0010 4.5V2a1 1 0 10-2 0v2.5a4.002 4.002 0 00-1.607.662A4.032 4.032 0 005.155 6H3v-1a3 3 0 012-2.828V5zm12 2h-2.155a4.017 4.017 0 00-1.07 1.353 4.017 4.017 0 00-1.07-1.353H9.845a4.017 4.017 0 00-1.07 1.353A4.017 4.017 0 007.705 7H5.552a4.032 4.032 0 00-1.238.838A4.002 4.002 0 003 9.5V11h14V9.5a4.002 4.002 0 00-1.314-2.662A4.032 4.032 0 0014.448 7zM3 12v3a3 3 0 003 3h8a3 3 0 003-3v-3H3z" clipRule="evenodd" />
    </svg>
);

const EndlessIcon = ({className}: {className?: string}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M13.25 10.75L15.25 12.75L13.25 14.75M17.25 10.75L19.25 12.75L17.25 14.75M4.75 12.75C4.75 16.25 7.75 18.75 11.25 18.75C14.75 18.75 17.75 16.25 17.75 12.75C17.75 9.25 14.75 6.75 11.25 6.75C9.375 6.75 7.625 7.625 6.5 9" />
    </svg>
)

const BackIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
    </svg>
);

const DailyRewardButton: React.FC<{onClick: () => void, disabled: boolean}> = ({onClick, disabled}) => (
    <button onClick={onClick} disabled={disabled} className="tertiary-button !py-2 !px-4 relative group">
        <GiftIcon className="w-6 h-6 inline-block mr-2" />
        <span className="font-display normal-case text-lg pt-1">Daily Gift</span>
        {!disabled && (
          <div className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-secondary-accent animate-ping group-hover:animate-none"></div>
        )}
        {!disabled && (
          <div className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-secondary-accent border-2 border-bg-dark-space"></div>
        )}
    </button>
)

const DifficultySelectScreen: React.FC<DifficultySelectScreenProps> = ({ playerProgress, onSelectDifficulty, onStartTutorial, onStartEndlessRun, playClick, totalFireflies, isDailyRewardAvailable, onClaimDailyReward, onBack }) => {
  
  const STARS_TO_UNLOCK_MEDIUM = Math.floor(levelsByDifficulty.easy.length * 3 * 0.5); // 50% of easy stars
  const STARS_TO_UNLOCK_HARD = Math.floor(levelsByDifficulty.medium.length * 3 * 0.5); // 50% of medium stars

  const [showRewardModal, setShowRewardModal] = useState(false);

  const progressByDifficulty = useMemo(() => {
    return {
        easy: Object.values(playerProgress.easy || {}).reduce((sum, stars) => sum + stars, 0),
        medium: Object.values(playerProgress.medium || {}).reduce((sum, stars) => sum + stars, 0),
        hard: Object.values(playerProgress.hard || {}).reduce((sum, stars) => sum + stars, 0),
    }
  }, [playerProgress]);
  
  const totalStars = progressByDifficulty.easy + progressByDifficulty.medium + progressByDifficulty.hard;
  const STARS_TO_UNLOCK_ENDLESS = 50;

  const isMediumLocked = progressByDifficulty.easy < STARS_TO_UNLOCK_MEDIUM;
  const isHardLocked = progressByDifficulty.medium < STARS_TO_UNLOCK_HARD;
  const isEndlessLocked = totalStars < STARS_TO_UNLOCK_ENDLESS;


  const handleClaim = () => {
      playClick();
      onClaimDailyReward();
      setShowRewardModal(true);
  }

  return (
    <>
    <div className="flex flex-col h-full text-white p-6 justify-center items-center">
        <header className="absolute top-4 left-4 right-4 z-10 flex justify-between items-center">
             <button onClick={() => { playClick(); onBack(); }} className="tertiary-button !w-14 !h-14 !p-0 flex items-center justify-center"><BackIcon /></button>
            <FirefliesDisplay count={totalFireflies} />
        </header>

        <main className="flex flex-col items-center justify-center text-center w-full max-w-xs sm:max-w-sm">
            <div className="animate-slide-in-up" style={{ animationDelay: '100ms' }}>
                 <h1 className="main-title" style={{fontSize: 'clamp(3rem, 12vw, 4.5rem)'}}>Select World</h1>
            </div>

            <div className="w-full space-y-4 mt-12">
               <div className="animate-slide-in-up" style={{ animationDelay: '300ms' }}>
                  <button onClick={() => {playClick(); onSelectDifficulty('easy');}} className="primary-button !text-xl !py-4 w-full flex justify-between items-center">
                      <span className="capitalize">Easy</span>
                      <div className="flex items-center gap-2 font-display text-base font-normal normal-case">
                        <span>{progressByDifficulty.easy} / {levelsByDifficulty.easy.length * 3}</span>
                        <StarIcon className="w-5 h-5 !text-yellow-100" />
                      </div>
                  </button>
               </div>
               
               <div className="animate-slide-in-up" style={{ animationDelay: '400ms' }}>
                  <button onClick={() => {playClick(); onSelectDifficulty('medium');}} disabled={isMediumLocked} className="primary-button !text-xl !py-4 w-full flex justify-between items-center">
                      <span className="capitalize">Medium</span>
                      {isMediumLocked ? (
                        <div className="flex items-center gap-2 font-display text-sm font-normal normal-case opacity-80">
                            <LockIcon className="w-5 h-5" />
                            <span>{STARS_TO_UNLOCK_MEDIUM}</span>
                            <StarIcon className="w-4 h-4 !text-yellow-100" />
                            <span>required</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 font-display text-base font-normal normal-case">
                            <span>{progressByDifficulty.medium} / {levelsByDifficulty.medium.length * 3}</span>
                            <StarIcon className="w-5 h-5 !text-yellow-100" />
                        </div>
                      )}
                  </button>
               </div>
               
                <div className="animate-slide-in-up" style={{ animationDelay: '500ms' }}>
                    <button onClick={() => {playClick(); onSelectDifficulty('hard');}} disabled={isHardLocked} className="primary-button !text-xl !py-4 w-full flex justify-between items-center">
                      <span className="capitalize">Hard</span>
                      {isHardLocked ? (
                        <div className="flex items-center gap-2 font-display text-sm font-normal normal-case opacity-80">
                            <LockIcon className="w-5 h-5" />
                            <span>{STARS_TO_UNLOCK_HARD}</span>
                            <StarIcon className="w-4 h-4 !text-yellow-100" />
                            <span>required</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 font-display text-base font-normal normal-case">
                            <span>{progressByDifficulty.hard} / {levelsByDifficulty.hard.length * 3}</span>
                            <StarIcon className="w-5 h-5 !text-yellow-100" />
                        </div>
                      )}
                  </button>
               </div>
               
                <div className="border-t-2 border-[var(--panel-border)]/50 my-4 animate-slide-in-up" style={{ animationDelay: '550ms' }}></div>

                <div className="animate-slide-in-up" style={{ animationDelay: '600ms' }}>
                    <button onClick={() => {playClick(); onStartEndlessRun();}} disabled={isEndlessLocked} className="danger-button !text-xl !py-4 w-full flex justify-between items-center">
                        <div className="flex items-center gap-3">
                           <EndlessIcon className="w-6 h-6" />
                            <span>Endless Adventure</span>
                        </div>
                         {isEndlessLocked && (
                             <div className="flex items-center gap-2 font-display text-sm font-normal text-red-200/80 tracking-normal">
                                <LockIcon className="w-4 h-4" />
                                <span>{STARS_TO_UNLOCK_ENDLESS - totalStars} more</span>
                                <StarIcon className="w-4 h-4" />
                            </div>
                        )}
                    </button>
                 </div>
            </div>
        </main>
        
        <footer className="absolute bottom-6 flex items-center justify-center gap-4 animate-fade-in" style={{animationDelay: '700ms'}}>
            {isDailyRewardAvailable && (
                <DailyRewardButton onClick={handleClaim} disabled={!isDailyRewardAvailable} />
            )}
            <button onClick={() => { playClick(); onStartTutorial(); }} className="secondary-button !py-2 !px-4">
                <span className="font-display normal-case text-lg pt-1">Practice</span>
            </button>
        </footer>
    </div>
    {showRewardModal && (
         <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-30 animate-fade-in" onClick={() => setShowRewardModal(false)}>
             <div className="glass-panel p-6 max-w-xs w-full text-center" onClick={e => e.stopPropagation()}>
                <h2 className="font-display text-4xl text-[var(--secondary-accent)]">A Gift!</h2>
                <p className="font-display text-xl text-text-primary mt-2 mb-4">You found some lost fireflies!</p>
                <div className="flex items-center justify-center gap-3 bg-slate-900/50 p-4 rounded-lg">
                    <FireflyIcon />
                    <span className="font-display text-4xl text-white pt-2">+25</span>
                </div>
                <button onClick={() => { playClick(); setShowRewardModal(false); }} className="primary-button w-full mt-6">Yay!</button>
             </div>
         </div>
    )}
    </>
  );
};

export default DifficultySelectScreen;