import React from 'react';
import type { PlayerUpgrades, UpgradeKey } from '../types';
import { UPGRADES } from '../upgrades';

interface UpgradesScreenProps {
    totalFireflies: number;
    upgrades: PlayerUpgrades;
    onBuyUpgrade: (item: UpgradeKey, cost: number) => void;
    onClose: () => void;
    playClick: () => void;
}

// --- Icons ---
const CloseIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>);
const FireflyIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-yellow-300" viewBox="0 0 20 20" fill="currentColor"><path d="M10 18a8 8 0 100-16 8 8 0 000 16z" /><path fillRule="evenodd" d="M7.707 5.293a1 1 0 010 1.414L5.414 9H14.5a1 1 0 110 2H5.414l2.293 2.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" transform="rotate(-45 10 10)" /></svg>);
const LongerLookIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>);
const KneePadsIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>);
const FireflyJarIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>);
const HearingIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M12 20.25a.75.75 0 01.75-.75v-2.69l3.375-3.375a.75.75 0 011.06 1.06l-3.75 3.75a.75.75 0 01-.53.22h-4.5a.75.75 0 01-.53-.22l-3.75-3.75a.75.75 0 011.06-1.06L9 16.81v2.69a.75.75 0 01.75.75z" /></svg>);


const ICONS: Record<UpgradeKey, React.ReactNode> = {
    longerLook: <LongerLookIcon />,
    kneePads: <KneePadsIcon />,
    fireflyJar: <FireflyJarIcon />,
    betterHearing: <HearingIcon />,
};

const UpgradeItem: React.FC<{
    itemKey: UpgradeKey,
    onBuy: () => void,
    canAfford: boolean,
    currentLevel: number,
    playClick: () => void,
}> = ({ itemKey, onBuy, canAfford, currentLevel, playClick }) => {
    const item = UPGRADES[itemKey];
    const isMaxLevel = currentLevel >= item.maxLevel;
    const cost = item.cost[currentLevel];

    const currentValueString = item.levelDescription(item.values[currentLevel]);
    const nextValueString = isMaxLevel ? 'MAX' : item.levelDescription(item.values[currentLevel + 1]);

    return (
        <div className="flex items-center gap-4 bg-black/20 p-3 rounded-lg border border-[var(--panel-border)]">
            <div className="text-[var(--secondary-accent)] flex-shrink-0">{ICONS[itemKey]}</div>
            <div className="flex-grow">
                <h3 className="font-display text-xl text-white">{item.name}</h3>
                <p className="font-display text-base text-text-secondary leading-tight">{item.baseDescription}</p>
                 <div className="flex gap-1 mt-2">
                    {Array.from({length: item.maxLevel}).map((_, i) => (
                        <div key={i} className={`h-1.5 flex-1 rounded-full transition-colors ${i < currentLevel ? 'bg-[var(--primary-accent)]' : 'bg-slate-600'}`}></div>
                    ))}
                 </div>
            </div>
            <div className="flex-shrink-0 w-28 text-center">
                {isMaxLevel ? (
                    <div className="flex flex-col items-center">
                        <span className="font-display text-lg text-white">{currentValueString}</span>
                        <span className="font-display text-base text-[var(--secondary-accent)]">MAX</span>
                    </div>
                ) : (
                    <>
                       <div className="font-display text-sm">
                           <span className="text-slate-300">{currentValueString}</span>
                           <span className="text-slate-400 mx-1">→</span>
                           <span className="font-semibold text-white">{nextValueString}</span>
                       </div>
                       <button 
                            onClick={() => { playClick(); onBuy(); }}
                            disabled={!canAfford}
                            className="primary-button !px-3 !py-1.5 flex items-center justify-center gap-2 w-full mt-1"
                        >
                            <FireflyIcon />
                            <span className="text-lg pt-1">{cost}</span>
                        </button>
                    </>
                )}
            </div>
        </div>
    );
};


const UpgradesScreen: React.FC<UpgradesScreenProps> = ({ totalFireflies, upgrades, onBuyUpgrade, onClose, playClick }) => {
    return (
        <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-30 animate-fade-in p-4" onClick={() => { playClick(); onClose(); }}>
            <div className="w-full max-w-lg" onClick={e => e.stopPropagation()}>
                <div className="glass-panel p-6 relative">
                    <button 
                        onClick={() => { playClick(); onClose(); }} 
                        className="absolute top-3 right-3 text-text-secondary hover:text-white transition-colors"
                        aria-label="Close Backpack"
                    >
                        <CloseIcon />
                    </button>
                    <h1 className="panel-header -mx-6 mt-[-1.5rem] mb-4 text-4xl">Your Backpack</h1>
                    
                    <div className="flex justify-center mb-6">
                        <div className="flex items-center gap-2 bg-[rgba(13,12,29,0.7)] backdrop-blur-sm rounded-full py-1.5 px-3 border border-[var(--panel-border)]">
                            <FireflyIcon />
                            <span className="font-display text-xl text-white tracking-wider pt-1">{totalFireflies}</span>
                        </div>
                    </div>
                    
                    <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-2">
                       {(Object.keys(UPGRADES) as UpgradeKey[]).map(key => {
                           const itemKey = key;
                           const currentLevel = upgrades[itemKey] || 0;
                           const cost = UPGRADES[itemKey].cost[currentLevel];
                           return (
                                <UpgradeItem
                                    key={itemKey}
                                    itemKey={itemKey}
                                    onBuy={() => onBuyUpgrade(itemKey, cost)}
                                    canAfford={totalFireflies >= cost}
                                    currentLevel={currentLevel}
                                    playClick={playClick}
                                />
                           )
                       })}
                    </div>

                    <button onClick={() => { playClick(); onClose(); }} className="secondary-button w-full mt-8">
                        Close Backpack
                    </button>
                </div>
            </div>
        </div>
    );
};

export default UpgradesScreen;