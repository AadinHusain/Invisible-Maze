import React from 'react';
import type { PlayerSettings } from '../types';

interface SettingsScreenProps {
    settings: PlayerSettings;
    onSettingsChange: (newSettings: PlayerSettings) => void;
    onClose: () => void;
    playClick: () => void;
}

const CloseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
);

const VolumeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.108 12 5v14c0 .892-1.077 1.337-1.707.707L5.586 15z" />
    </svg>
)

const VibrationIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5.636 5.636a9 9 0 1012.728 0M12 3v9" />
    </svg>
)

const Toggle: React.FC<{enabled: boolean, onChange: (enabled: boolean) => void, ariaLabel: string}> = ({ enabled, onChange, ariaLabel }) => (
    <button
      role="switch"
      aria-checked={enabled}
      aria-label={ariaLabel}
      onClick={() => onChange(!enabled)}
      className={`${enabled ? 'bg-[var(--primary-accent)]' : 'bg-slate-600'} relative inline-flex items-center h-8 w-14 rounded-full transition-colors duration-300 ease-in-out`}
    >
      <span
        className={`${ enabled ? 'translate-x-7' : 'translate-x-1'} inline-block w-6 h-6 transform bg-white rounded-full transition-transform duration-300 ease-in-out`}
      />
    </button>
)


const SettingsScreen: React.FC<SettingsScreenProps> = ({ settings, onSettingsChange, onClose, playClick }) => {

    const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newVolume = parseFloat(e.target.value);
        onSettingsChange({ ...settings, masterVolume: newVolume });
    };

    const handleVibrationChange = (enabled: boolean) => {
        onSettingsChange({ ...settings, vibration: enabled });
    }

    return (
        <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-30 animate-fade-in p-4" onClick={() => { playClick(); onClose(); }}>
            <div className="w-full max-w-sm" onClick={e => e.stopPropagation()}>
                <div className="glass-panel p-6 relative">
                    <button 
                        onClick={() => { playClick(); onClose(); }} 
                        className="absolute top-3 right-3 text-text-secondary hover:text-white transition-colors"
                        aria-label="Close settings"
                    >
                        <CloseIcon />
                    </button>
                    <h1 className="panel-header -mx-6 mt-[-1.5rem] mb-8 text-4xl">Settings</h1>
                    
                    <div className="space-y-8">
                        {/* Volume Control */}
                        <div className="flex flex-col gap-2">
                            <label htmlFor="volume-slider" className="flex items-center gap-3 font-display text-2xl text-text-primary">
                                <VolumeIcon />
                                <span>Volume</span>
                            </label>
                            <input
                                id="volume-slider"
                                type="range"
                                min="0"
                                max="1"
                                step="0.05"
                                value={settings.masterVolume}
                                onChange={handleVolumeChange}
                                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer range-lg accent-[var(--primary-accent)]"
                            />
                        </div>

                        {/* Vibration Control */}
                        <div className="flex items-center justify-between">
                            <label className="flex items-center gap-3 font-display text-2xl text-text-primary">
                                <VibrationIcon />
                                <span>Wiggles</span>
                            </label>
                            <Toggle enabled={settings.vibration} onChange={handleVibrationChange} ariaLabel="Toggle haptic feedback" />
                        </div>
                    </div>

                    <button onClick={() => { playClick(); onClose(); }} className="secondary-button w-full mt-10">
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SettingsScreen;