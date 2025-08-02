import React from 'react';

interface PauseMenuProps {
  onResume: () => void;
  onRestart: () => void;
  onExitToLevelSelect: () => void;
  onExitToMainMenu: () => void;
  playClick: () => void;
  isEndlessMode: boolean;
  onEndRun: () => void;
}

const PauseMenu: React.FC<PauseMenuProps> = ({ onResume, onRestart, onExitToLevelSelect, onExitToMainMenu, playClick, isEndlessMode, onEndRun }) => {
  return (
    <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md flex flex-col items-center justify-center z-20 animate-fade-in p-4">
        <div className="w-full max-w-xs sm:max-w-sm">
            <div className="glass-panel p-6">
                <h1 className="panel-header -mx-6 mt-[-1.5rem] mb-8 text-4xl">Paused</h1>
                <div className="space-y-4 w-full flex flex-col items-center">
                    <button onClick={() => { playClick(); onResume(); }} className="secondary-button w-full">Resume</button>
                    {isEndlessMode ? (
                        <button onClick={() => { playClick(); onEndRun(); }} className="danger-button w-full">End Adventure</button>
                    ) : (
                        <>
                            <button onClick={() => { playClick(); onRestart(); }} className="primary-button w-full">Restart</button>
                            <button onClick={() => { playClick(); onExitToLevelSelect(); }} className="tertiary-button w-full">Select Area</button>
                            <button onClick={() => { playClick(); onExitToMainMenu(); }} className="danger-button w-full">Main Menu</button>
                        </>
                    )}
                </div>
            </div>
        </div>
    </div>
  );
};

export default PauseMenu;