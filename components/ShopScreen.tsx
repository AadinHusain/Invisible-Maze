import React from 'react';
import type { PlayerInventory, ShopItemKey } from '../types';

interface ShopScreenProps {
    totalFireflies: number;
    inventory: PlayerInventory;
    onBuyItem: (item: ShopItemKey, cost: number) => void;
    onClose: () => void;
    playClick: () => void;
}

// --- Icons ---
const CloseIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>);
const FireflyIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-yellow-300" viewBox="0 0 20 20" fill="currentColor"><path d="M10 18a8 8 0 100-16 8 8 0 000 16z" /><path fillRule="evenodd" d="M7.707 5.293a1 1 0 010 1.414L5.414 9H14.5a1 1 0 110 2H5.414l2.293 2.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" transform="rotate(-45 10 10)" /></svg>);
const PeekIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>);
const WhisperIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" /></svg>);
const ShoesIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M8 11V6.5a3.5 3.5 0 117 0V11m-7 0v4.5a3.5 3.5 0 007 0V11" /></svg>);

const SHOP_ITEMS: { id: ShopItemKey, name: string, description: string, cost: number, icon: React.ReactNode }[] = [
    { id: 'extraPeek', name: 'Firefly Charm', description: 'Start your next adventure with one free Peek.', cost: 50, icon: <PeekIcon /> },
    { id: 'friendlyWhisper', name: 'Friendly Whisper', description: 'Reveals the first 3 steps of the right path.', cost: 80, icon: <WhisperIcon /> },
    { id: 'magicShoes', name: 'Magic Shoes', description: 'One-time use to walk through a single wall.', cost: 120, icon: <ShoesIcon /> },
];

const ShopItem: React.FC<{
    item: typeof SHOP_ITEMS[0],
    onBuy: () => void,
    canAfford: boolean,
    currentCount: number,
    playClick: () => void,
}> = ({ item, onBuy, canAfford, currentCount, playClick }) => {
    return (
        <div className="flex items-center gap-4 bg-black/20 p-3 rounded-lg border border-[var(--panel-border)]">
            <div className="text-[var(--secondary-accent)] flex-shrink-0">{item.icon}</div>
            <div className="flex-grow">
                <h3 className="font-display text-xl text-white">{item.name}</h3>
                <p className="font-display text-base text-text-secondary">{item.description}</p>
                 <p className="font-display text-sm text-blue-300 mt-1">You have: {currentCount}</p>
            </div>
            <div className="flex-shrink-0">
                <button 
                    onClick={() => { playClick(); onBuy(); }}
                    disabled={!canAfford}
                    className="primary-button !px-3 !py-2 flex items-center gap-2"
                >
                    <FireflyIcon />
                    <span className="text-lg pt-1">{item.cost}</span>
                </button>
            </div>
        </div>
    );
};

const ShopScreen: React.FC<ShopScreenProps> = ({ totalFireflies, inventory, onBuyItem, onClose, playClick }) => {
    return (
        <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-30 animate-fade-in p-4" onClick={() => { playClick(); onClose(); }}>
            <div className="w-full max-w-md" onClick={e => e.stopPropagation()}>
                <div className="glass-panel p-6 relative">
                    <button 
                        onClick={() => { playClick(); onClose(); }} 
                        className="absolute top-3 right-3 text-text-secondary hover:text-white transition-colors"
                        aria-label="Close shop"
                    >
                        <CloseIcon />
                    </button>
                    <h1 className="panel-header -mx-6 mt-[-1.5rem] mb-4 text-4xl">The Candy Shop</h1>
                    
                    <div className="flex justify-center mb-6">
                        <div className="flex items-center gap-2 bg-[rgba(13,12,29,0.7)] backdrop-blur-sm rounded-full py-1.5 px-3 border border-[var(--panel-border)]">
                            <FireflyIcon />
                            <span className="font-display text-xl text-white tracking-wider pt-1">{totalFireflies}</span>
                        </div>
                    </div>
                    
                    <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-2">
                       {SHOP_ITEMS.map(item => (
                           <ShopItem
                               key={item.id}
                               item={item}
                               onBuy={() => onBuyItem(item.id, item.cost)}
                               canAfford={totalFireflies >= item.cost}
                               currentCount={inventory[item.id]}
                               playClick={playClick}
                           />
                       ))}
                    </div>

                    <button onClick={() => { playClick(); onClose(); }} className="secondary-button w-full mt-8">
                        Exit Shop
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ShopScreen;