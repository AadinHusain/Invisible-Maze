import React from 'react';
import type { UnlockedAchievements } from '../types';
import { achievementsList } from '../achievements';

interface AchievementsScreenProps {
    unlockedAchievements: UnlockedAchievements;
    unclaimedAchievements: string[];
    onClaimAchievement: (id: string) => void;
    onClose: () => void;
    playClick: () => void;
}

const CloseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
);

const TrophyIcon: React.FC<{unlocked: boolean}> = ({unlocked}) => (
    <svg xmlns="http://www.w3.org/2000/svg" 
      className={`w-12 h-12 flex-shrink-0 transition-all duration-500 ${unlocked ? 'text-yellow-400 drop-shadow-[0_2px_4px_rgba(250,202,21,0.4)]' : 'text-slate-600'}`} 
      viewBox="0 0 20 20" fill="currentColor">
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8-2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
);

const FireflyIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className || "w-4 h-4 text-yellow-300"} viewBox="0 0 20 20" fill="currentColor">
       <path d="M10 18a8 8 0 100-16 8 8 0 000 16z" />
       <path fillRule="evenodd" d="M7.707 5.293a1 1 0 010 1.414L5.414 9H14.5a1 1 0 110 2H5.414l2.293 2.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" transform="rotate(-45 10 10)" />
    </svg>
);

const AchievementsScreen: React.FC<AchievementsScreenProps> = ({ unlockedAchievements, unclaimedAchievements, onClaimAchievement, onClose, playClick }) => {
    
    const sortedAchievements = [...achievementsList].sort((a, b) => {
        const aUnlocked = !!unlockedAchievements[a.id];
        const bUnlocked = !!unlockedAchievements[b.id];
        const aClaimable = aUnlocked && unclaimedAchievements.includes(a.id);
        const bClaimable = bUnlocked && unclaimedAchievements.includes(b.id);
        
        if (aClaimable && !bClaimable) return -1;
        if (!aClaimable && bClaimable) return 1;
        if (aUnlocked && !bUnlocked) return -1;
        if (!aUnlocked && bUnlocked) return 1;
        
        return 0; // Keep original order if status is the same
    });

    return (
        <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-30 animate-fade-in p-4" onClick={() => { playClick(); onClose(); }}>
            <div className="w-full max-w-lg" onClick={e => e.stopPropagation()}>
                <div className="glass-panel p-6 relative">
                    <button 
                        onClick={() => { playClick(); onClose(); }} 
                        className="absolute top-3 right-3 text-text-secondary hover:text-white transition-colors"
                        aria-label="Close achievements screen"
                    >
                        <CloseIcon />
                    </button>
                    <h1 className="panel-header -mx-6 mt-[-1.5rem] mb-6 text-4xl">My Stickers</h1>
                    
                    <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
                       {sortedAchievements.map(ach => {
                           const unlockedInfo = unlockedAchievements[ach.id];
                           const isUnlocked = !!unlockedInfo;
                           const isClaimable = isUnlocked && unclaimedAchievements.includes(ach.id);
                           const isClaimed = isUnlocked && !isClaimable;
                           const unlockedDate = isUnlocked ? new Date(unlockedInfo.unlockedAt).toLocaleDateString() : '';

                           return (
                               <div key={ach.id} className={`flex items-center gap-4 bg-black/20 p-3 rounded-lg border transition-all duration-500 ${isUnlocked ? 'border-yellow-400/30' : 'border-slate-700/50 saturate-0 opacity-70'}`}>
                                   <TrophyIcon unlocked={isUnlocked} />
                                   <div className="flex-grow">
                                       <h3 className={`font-display text-xl ${isUnlocked ? 'text-white' : 'text-slate-300'}`}>{ach.name}</h3>
                                       <p className="font-display text-base text-slate-400">{ach.description}</p>
                                       {isUnlocked && <p className="font-display text-sm text-yellow-400/70 mt-1">Found: {unlockedDate}</p>}
                                   </div>
                                    <div className="flex-shrink-0 w-28 text-center">
                                        {isClaimable ? (
                                            <button 
                                                onClick={() => { onClaimAchievement(ach.id); }}
                                                className="primary-button !py-2 !px-3 w-full"
                                            >
                                                Claim +{ach.reward}
                                            </button>
                                        ) : (
                                            <div className={`flex items-center justify-center gap-1 bg-slate-900/50 px-3 py-2 rounded-md transition-all duration-500 ${isClaimed ? 'opacity-50' : 'opacity-80'}`}>
                                                <span className={`font-display text-xl ${isClaimed ? 'text-slate-400' : 'text-yellow-300'}`}>+{ach.reward}</span>
                                                <FireflyIcon className={`w-5 h-5 ${isClaimed ? 'text-slate-400' : 'text-yellow-300'}`} />
                                            </div>
                                        )}
                                   </div>
                               </div>
                           );
                       })}
                    </div>

                </div>
            </div>
        </div>
    );
};

export default AchievementsScreen;