import React from 'react';

interface StartScreenProps {
  onPlay: () => void;
  onOpenShop: () => void;
  onOpenBackpack: () => void;
  onOpenStickers: () => void;
  onOpenJournal: () => void;
  playClick: () => void;
  totalFireflies: number;
  unclaimedAchievementsCount: number;
}

// --- Icons for Menu Buttons ---
const ShopIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
  </svg>
);
const BackpackIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 7a2 2 0 012 2v10a2 2 0 01-2 2h-1.382a2 2 0 00-1.21.37L12 21.75l-.408-.38a2 2 0 00-1.21-.37H9a2 2 0 01-2-2V9a2 2 0 012-2h6z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 7a2 2 0 012 2v2a2 2 0 01-2 2h-6a2 2 0 01-2-2V9a2 2 0 012-2h1.382a2 2 0 001.21-.37L12 4.25l.408.38a2 2 0 001.21.37H15z" />
    </svg>
);
const StickersIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 5v14a2 2 0 002 2h10a2 2 0 002-2V5M19 5a2 2 0 00-2-2H7a2 2 0 00-2 2" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 14l2-2 4 4 2-2" />
  </svg>
);
const JournalIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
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


const StartScreen: React.FC<StartScreenProps> = ({ 
    onPlay,
    onOpenShop,
    onOpenBackpack,
    onOpenStickers,
    onOpenJournal,
    playClick, 
    totalFireflies,
    unclaimedAchievementsCount
}) => {
    const MenuButton: React.FC<{
        onClick: () => void,
        icon: React.ReactNode,
        children: React.ReactNode
    }> = ({ onClick, icon, children }) => (
        <button 
            onClick={() => { playClick(); onClick(); }} 
            className="secondary-button flex flex-col items-center justify-center p-3 aspect-square"
        >
            {icon}
            <span className="mt-2 text-sm font-semibold tracking-widest">{children}</span>
        </button>
    );

    return (
      <div className="flex flex-col h-full text-white p-6 justify-center items-center animate-fade-in">
        <header className="absolute top-4 right-4">
            <FirefliesDisplay count={totalFireflies} />
        </header>

        <main className="flex flex-col items-center justify-center text-center w-full max-w-xs sm:max-w-sm">
            <div className="animate-slide-in-up" style={{ animationDelay: '100ms' }}>
                 <h1 className="main-title">Invisible Maze</h1>
            </div>

            <div className="w-full space-y-4 mt-12">
               <div className="animate-slide-in-up" style={{ animationDelay: '300ms' }}>
                  <button onClick={() => { playClick(); onPlay(); }} className="primary-button !text-2xl !py-4 w-full">Play</button>
               </div>
               
               <div className="animate-slide-in-up grid grid-cols-2 gap-4" style={{ animationDelay: '400ms' }}>
                  <MenuButton onClick={onOpenShop} icon={<ShopIcon />}>Shop</MenuButton>
                  <MenuButton onClick={onOpenBackpack} icon={<BackpackIcon />}>Backpack</MenuButton>
                  <MenuButton onClick={onOpenStickers} icon={
                    <div className="relative">
                        <StickersIcon />
                        {unclaimedAchievementsCount > 0 && (
                            <>
                                <div className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-[var(--primary-accent)] animate-ping"></div>
                                <div className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-[var(--primary-accent)] border-2 border-[var(--bg-dark-space)]"></div>
                            </>
                        )}
                    </div>
                  }>Stickers</MenuButton>
                  <MenuButton onClick={onOpenJournal} icon={<JournalIcon />}>Settings</MenuButton>
               </div>
            </div>
        </main>
      </div>
    )
}

export default StartScreen;