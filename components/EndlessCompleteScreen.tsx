import React from 'react';

interface EndlessCompleteScreenProps {
  maxDepth: number;
  totalFireflies: number;
  onRestart: () => void;
  onMainMenu: () => void;
  playClick: () => void;
}

const FireflyIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className || "w-10 h-10 text-yellow-300"} viewBox="0 0 20 20" fill="currentColor">
       <path d="M10 18a8 8 0 100-16 8 8 0 000 16z" />
       <path fillRule="evenodd" d="M7.707 5.293a1 1 0 010 1.414L5.414 9H14.5a1 1 0 110 2H5.414l2.293 2.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" transform="rotate(-45 10 10)" />
    </svg>
);

const EndlessIcon = ({className}: {className?: string}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M13.25 10.75L15.25 12.75L13.25 14.75M17.25 10.75L19.25 12.75L17.25 14.75M4.75 12.75C4.75 16.25 7.75 18.75 11.25 18.75C14.75 18.75 17.75 16.25 17.75 12.75C17.75 9.25 14.75 6.75 11.25 6.75C9.375 6.75 7.625 7.625 6.5 9" />
    </svg>
)

const EndlessCompleteScreen: React.FC<EndlessCompleteScreenProps> = ({ maxDepth, totalFireflies, onRestart, onMainMenu, playClick }) => {
    return (
        <div className="flex flex-col items-center justify-center h-full p-4 text-center overflow-auto">
             <div className="animate-slide-in-up w-full max-w-xs sm:max-w-sm">
                <div className="glass-panel p-6 pt-2">
                    <h1 className="panel-header -mx-6 mb-4">Adventure Over!</h1>
                    
                    <div className="flex flex-col items-center justify-center space-y-4 my-8">
                        <div className="text-center">
                            <h2 className="font-display text-xl text-text-secondary tracking-wider">MAX DEPTH</h2>
                             <div className="flex items-baseline justify-center gap-3">
                                <EndlessIcon className="w-10 h-10 text-[var(--danger)]" />
                                <span className="font-display text-6xl text-white pt-4">{maxDepth}</span>
                             </div>
                        </div>

                        <div className="text-center">
                             <h2 className="font-display text-xl text-text-secondary tracking-wider">REWARD</h2>
                             <div className="flex items-baseline justify-center gap-3">
                                <FireflyIcon className="w-10 h-10" />
                                <span className="font-display text-6xl text-white pt-4">+{totalFireflies}</span>
                            </div>
                        </div>
                    </div>

                    <p className="font-display text-lg text-blue-200 mb-6 -mt-2">Check your Stickers page for any new rewards!</p>

                    <div className="flex flex-col gap-4 mt-8 animate-fade-in" style={{animationDelay: '200ms'}}>
                        <button onClick={() => { playClick(); onRestart(); }} className="danger-button">Go Again!</button>
                        <button onClick={() => { playClick(); onMainMenu(); }} className="tertiary-button">Main Menu</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EndlessCompleteScreen;