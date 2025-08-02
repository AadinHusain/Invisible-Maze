

import React, { useState, useCallback, useEffect, useMemo } from 'react';
import StartScreen from './components/StartScreen';
import DifficultySelectScreen from './components/DifficultySelectScreen';
import LevelSelectScreen from './components/LevelSelectScreen';
import MazePreviewScreen from './components/MazePreviewScreen';
import GameScreen from './components/GameScreen';
import LevelCompleteScreen from './components/LevelCompleteScreen';
import TutorialScreen from './components/TutorialScreen';
import SettingsScreen from './components/SettingsScreen';
import ShopScreen from './components/ShopScreen';
import AchievementsScreen from './components/AchievementsScreen';
import UpgradesScreen from './components/UpgradesScreen';
import EndlessCompleteScreen from './components/EndlessCompleteScreen';
import { useAudio } from './hooks/useAudio';
import { useMaze } from './hooks/useMaze';
import { levelsByDifficulty } from './levels';
import { levelThemes } from './level-themes';
import { achievementsList } from './achievements';
import { UPGRADES } from './upgrades';
import type { PlayerProgress, Difficulty, CurrentLevelData, PlayerSettings, PlayerInventory, CompletionData, UnlockedAchievements, Achievement, PlayerUpgrades, UpgradeKey, EndlessRunData, EndlessCompletionData } from './types';

type AppState = 'start_screen' | 'difficulty_select' | 'level_select' | 'preview' | 'playing' | 'level_complete' | 'tutorial' | 'settings' | 'shop' | 'achievements' | 'upgrades' | 'endless_playing' | 'endless_complete';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>('start_screen');
  const audioControls = useAudio();
  const { generateMaze } = useMaze();
  
  const [playerProgress, setPlayerProgress] = useState<PlayerProgress>(() => {
    try { const saved = localStorage.getItem('playerProgress'); return saved ? JSON.parse(saved) : { easy: {}, medium: {}, hard: {} }; }
    catch (e) { return { easy: {}, medium: {}, hard: {} }; }
  });

  const [totalFireflies, setTotalFireflies] = useState<number>(() => {
    try { const saved = localStorage.getItem('totalFireflies'); return saved ? parseInt(saved, 10) : 0; }
    catch(e) { return 0; }
  });
  
  const [settings, setSettings] = useState<PlayerSettings>(() => {
     try { const saved = localStorage.getItem('playerSettings'); return saved ? JSON.parse(saved) : { masterVolume: 0.8, vibration: true }; }
     catch (e) { return { masterVolume: 0.8, vibration: true }; }
  });
  
  const [inventory, setInventory] = useState<PlayerInventory>(() => {
    try { const saved = localStorage.getItem('playerInventory'); return saved ? JSON.parse(saved) : { extraPeek: 0, friendlyWhisper: 0, magicShoes: 0 }; }
    catch(e) { return { extraPeek: 0, friendlyWhisper: 0, magicShoes: 0 }; }
  });

  const [unlockedAchievements, setUnlockedAchievements] = useState<UnlockedAchievements>(() => {
    try { const saved = localStorage.getItem('unlockedAchievements'); return saved ? JSON.parse(saved) : {}; }
    catch(e) { return {}; }
  });
  
  const [unclaimedAchievements, setUnclaimedAchievements] = useState<string[]>(() => {
    try { const saved = localStorage.getItem('unclaimedAchievements'); return saved ? JSON.parse(saved) : []; }
    catch(e) { return []; }
  });

  const [playerUpgrades, setPlayerUpgrades] = useState<PlayerUpgrades>(() => {
    try { const saved = localStorage.getItem('playerUpgrades'); return saved ? JSON.parse(saved) : { longerLook: 0, kneePads: 0, fireflyJar: 0, betterHearing: 0 }; }
    catch(e) { return { longerLook: 0, kneePads: 0, fireflyJar: 0, betterHearing: 0 }; }
  });

  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty | null>(null);
  const [currentLevelData, setCurrentLevelData] = useState<CurrentLevelData | null>(null);
  const [completionData, setCompletionData] = useState<CompletionData | null>(null);
  const [endlessRunData, setEndlessRunData] = useState<EndlessRunData>({isActive: false, depth: 1, firefliesEarned: 0, seed: 0});
  const [endlessCompletionData, setEndlessCompletionData] = useState<EndlessCompletionData | null>(null);
  const [isPaused, setIsPaused] = useState(false);

  const [lastRewardClaimed, setLastRewardClaimed] = useState<string | null>(() => {
    try { return localStorage.getItem('lastRewardClaimed'); } catch (e) { return null; }
  });

  const isDailyRewardAvailable = useMemo(() => {
    if (!lastRewardClaimed) return true;
    const lastDate = new Date(lastRewardClaimed);
    const today = new Date();
    return lastDate.getFullYear() !== today.getFullYear() || lastDate.getMonth() !== today.getMonth() || lastDate.getDate() !== today.getDate();
  }, [lastRewardClaimed]);

  const handleClaimDailyReward = useCallback(() => {
    if (!isDailyRewardAvailable) return;
    const rewardAmount = 25;
    setTotalFireflies(prev => prev + rewardAmount);
    const today = new Date().toISOString();
    setLastRewardClaimed(today);
    try { localStorage.setItem('lastRewardClaimed', today); } catch (e) { console.error("Could not save lastRewardClaimed to localStorage", e); }
  }, [isDailyRewardAvailable]);

  // --- Persistence Effects ---
  useEffect(() => { try { localStorage.setItem('totalFireflies', totalFireflies.toString()); } catch (e) { console.error("Could not save total fireflies", e); } }, [totalFireflies]);
  useEffect(() => { try { localStorage.setItem('playerProgress', JSON.stringify(playerProgress)); } catch (e) { console.error("Could not save player progress", e); } }, [playerProgress]);
  useEffect(() => { try { localStorage.setItem('playerSettings', JSON.stringify(settings)); audioControls.setMasterVolume(settings.masterVolume); } catch (e) { console.error("Could not save settings", e); } }, [settings, audioControls]);
  useEffect(() => { try { localStorage.setItem('playerInventory', JSON.stringify(inventory)); } catch (e) { console.error("Could not save inventory", e); } }, [inventory]);
  useEffect(() => { try { localStorage.setItem('unlockedAchievements', JSON.stringify(unlockedAchievements)); } catch (e) { console.error("Could not save achievements", e); } }, [unlockedAchievements]);
  useEffect(() => { try { localStorage.setItem('unclaimedAchievements', JSON.stringify(unclaimedAchievements)); } catch (e) { console.error("Could not save unclaimed achievements", e); } }, [unclaimedAchievements]);
  useEffect(() => { try { localStorage.setItem("playerUpgrades", JSON.stringify(playerUpgrades)); } catch (e) { console.error("Could not save upgrades", e); } }, [playerUpgrades]);

  useEffect(() => {
    audioControls.initializeAudio();
    audioControls.playBackgroundMusic();
  }, [audioControls]);


  // --- Navigation and State Handlers ---
  const handleSelectDifficulty = useCallback((difficulty: Difficulty) => { audioControls.initializeAudio(); setSelectedDifficulty(difficulty); setAppState('level_select'); }, [audioControls]);
  const handleStartTutorial = useCallback(() => { audioControls.initializeAudio(); setAppState('tutorial'); }, [audioControls]);
  const handleBackToStart = useCallback(() => { setAppState("start_screen"); audioControls.playBackgroundMusic(); }, [audioControls]);
  
  const generateLevelForEndless = useCallback((depth: number, seed: number) => {
    const size = 8 + Math.floor(depth * 0.75);
    const width = Math.min(30, size);
    const height = Math.min(40, Math.floor(width * 1.2));

    // Determine difficulty based on depth for features
    let difficulty: Difficulty = 'easy';
    if (depth >= 10) {
        difficulty = 'hard';
    } else if (depth >= 5) {
        difficulty = 'medium';
    }

    const { generatedMaze, generatedStartPos, generatedEndPos, generatedBeaconPos, generatedTeleporters, generatedKeyPos, generatedDoorPos } = generateMaze(width, height, seed + depth, difficulty);
    
    setCurrentLevelData({
      difficulty, // For feature generation
      levelNumber: depth, // Display depth
      levelName: `Depth ${depth}`,
      lore: null, // No lore in endless
      maze: generatedMaze,
      startPos: generatedStartPos,
      endPos: generatedEndPos,
      beaconPos: generatedBeaconPos,
      teleporters: generatedTeleporters,
      keyPos: generatedKeyPos,
      doorPos: generatedDoorPos,
    });
  }, [generateMaze]);

  const handleStartEndlessRun = useCallback(() => {
    audioControls.initializeAudio();
    audioControls.playBackgroundMusic();
    const newRunData = {
        isActive: true,
        depth: 1,
        firefliesEarned: 0,
        seed: Date.now(), // New seed for each run
    };
    setEndlessRunData(newRunData);
    generateLevelForEndless(newRunData.depth, newRunData.seed);
    setAppState("endless_playing");
  }, [audioControls, generateLevelForEndless]);

  const handleEndlessLevelComplete = useCallback(() => {
    const currentDepth = endlessRunData.depth;
    const firefliesForLevel = 5 + Math.floor(currentDepth * 1.5);
    const newRunData = {
        ...endlessRunData,
        depth: currentDepth + 1,
        firefliesEarned: endlessRunData.firefliesEarned + firefliesForLevel
    };
    setEndlessRunData(newRunData);
    generateLevelForEndless(newRunData.depth, newRunData.seed);
  }, [endlessRunData, generateLevelForEndless]);
  
  const handleEndEndlessRun = useCallback(() => {
    const finalData: EndlessCompletionData = {
        maxDepth: endlessRunData.depth,
        totalFireflies: endlessRunData.firefliesEarned
    };
    
    const newlyUnlocked: Achievement[] = [];
    for (const achievement of achievementsList) {
        if (!unlockedAchievements[achievement.id]) {
            if (achievement.check({ endless: finalData }, playerProgress, inventory, totalFireflies, playerUpgrades)) {
                newlyUnlocked.push(achievement);
            }
        }
    }
    
    if (newlyUnlocked.length > 0) {
        setUnlockedAchievements(prev => {
            const newAchievements = { ...prev };
            newlyUnlocked.forEach(ach => newAchievements[ach.id] = { unlockedAt: new Date().toISOString() });
            return newAchievements;
        });
        setUnclaimedAchievements(prev => {
            const newIds = newlyUnlocked.map(ach => ach.id);
            return [...new Set([...prev, ...newIds])];
        });
    }

    setTotalFireflies(prev => prev + finalData.totalFireflies);
    
    setEndlessCompletionData(finalData);
    setEndlessRunData({isActive: false, depth: 1, firefliesEarned: 0, seed: 0}); // Reset run data
    setAppState("endless_complete");
    setIsPaused(false);
    audioControls.playBackgroundMusic();

  }, [endlessRunData, playerProgress, inventory, totalFireflies, playerUpgrades, unlockedAchievements, audioControls]);


  const handleSelectLevel = useCallback((levelNumber: number) => {
    if (!selectedDifficulty) return;
    const levelConfig = levelsByDifficulty[selectedDifficulty].find(l => l.level === levelNumber);
    if (!levelConfig) return;

    const { generatedMaze, generatedStartPos, generatedEndPos, generatedBeaconPos, generatedTeleporters, generatedKeyPos, generatedDoorPos } = generateMaze(levelConfig.width, levelConfig.height, levelConfig.seed, selectedDifficulty);
    
    const theme = levelThemes[(levelNumber - 1) % levelThemes.length];

    setCurrentLevelData({
      difficulty: selectedDifficulty,
      levelNumber: levelConfig.level,
      levelName: theme.name,
      lore: theme.lore,
      maze: generatedMaze,
      startPos: generatedStartPos,
      endPos: generatedEndPos,
      beaconPos: generatedBeaconPos,
      teleporters: generatedTeleporters,
      keyPos: generatedKeyPos,
      doorPos: generatedDoorPos,
    });
    setAppState('preview');

  }, [generateMaze, selectedDifficulty]);

  const handleStartPreview = useCallback(() => { setAppState("playing"); audioControls.playBackgroundMusic(); }, [audioControls]);
  const handleExitToMainMenu = useCallback(() => { setCurrentLevelData(null); setCompletionData(null); setSelectedDifficulty(null); setAppState("start_screen"); setEndlessRunData({isActive: false, depth: 1, firefliesEarned: 0, seed: 0}); audioControls.stopBackgroundMusic(); }, [audioControls]);
  const handleBackToLevelSelect = useCallback(() => { setAppState('level_select'); audioControls.stopBackgroundMusic(); }, [audioControls]);
  const handleBackToDifficultySelect = useCallback(() => { setSelectedDifficulty(null); setAppState('difficulty_select'); }, []);
  const handleFireflyUsed = useCallback(() => { setTotalFireflies(prev => Math.max(0, prev - 1)); }, []);
  const handleItemUsed = useCallback((item: keyof PlayerInventory) => { setInventory(prev => ({...prev, [item]: Math.max(0, prev[item] - 1)})); }, []);

  const handleGameFinish = useCallback((stats: Pick<CompletionData, 'moveCount' | 'peekUsed' | 'wallHits' | 'teleporterUsed' | 'keyCollected'>) => {
    if (endlessRunData.isActive) {
        handleEndlessLevelComplete();
        return;
    }

    if (!currentLevelData || !selectedDifficulty) return;
    const levelConfig = levelsByDifficulty[selectedDifficulty].find(l => l.level === currentLevelData.levelNumber);
    if (!levelConfig) return;

    const star1 = true;
    const star2 = stats.moveCount <= levelConfig.starMoveLimit;
    const star3 = !stats.peekUsed;
    const totalStars = (star1 ? 1 : 0) + (star2 ? 1 : 0) + (star3 ? 1 : 0);
    
    let baseFireflies = 0;
    if (selectedDifficulty === 'easy') baseFireflies = 5;
    else if (selectedDifficulty === 'medium') baseFireflies = 10;
    else if (selectedDifficulty === 'hard') baseFireflies = 20;
    
    let starBonusFireflies = 0;
    if (totalStars === 3) { starBonusFireflies = selectedDifficulty === 'easy' ? 5 : selectedDifficulty === 'medium' ? 10 : 20; }
    
    const scavengerLevel = playerUpgrades.fireflyJar || 0;
    const scavengerBonus = UPGRADES.fireflyJar.values[scavengerLevel] || 0;

    const futureProgress = {...playerProgress};
    futureProgress[selectedDifficulty][currentLevelData.levelNumber] = Math.max(futureProgress[selectedDifficulty][currentLevelData.levelNumber] || 0, totalStars);

    const newlyUnlockedAchievements: Achievement[] = [];
    const checkData: Partial<CompletionData> = { ...stats, levelNumber: currentLevelData.levelNumber, starsEarned: totalStars, difficulty: selectedDifficulty };

    for (const achievement of achievementsList) {
        if (!unlockedAchievements[achievement.id]) {
            if (achievement.check({ completion: checkData }, futureProgress, inventory, totalFireflies, playerUpgrades)) {
                newlyUnlockedAchievements.push(achievement);
            }
        }
    }

    const totalFirefliesEarned = baseFireflies + starBonusFireflies + scavengerBonus;
    setTotalFireflies(prev => prev + totalFirefliesEarned);
    
    if (newlyUnlockedAchievements.length > 0) {
        setUnlockedAchievements(prevUnlocked => {
            const newAchievements = { ...prevUnlocked };
            for (const ach of newlyUnlockedAchievements) {
                newAchievements[ach.id] = { unlockedAt: new Date().toISOString() };
            }
            return newAchievements;
        });
        setUnclaimedAchievements(prev => {
            const newIds = newlyUnlockedAchievements.map(ach => ach.id);
            return [...new Set([...prev, ...newIds])];
        });
    }

    const fullCompletionData: CompletionData = { ...stats, levelNumber: currentLevelData.levelNumber, starsEarned: totalStars, firefliesEarned: totalFirefliesEarned, difficulty: selectedDifficulty, newlyUnlocked: newlyUnlockedAchievements };

    setPlayerProgress(prev => {
        const newProgress = { ...prev };
        const currentBest = newProgress[selectedDifficulty][currentLevelData.levelNumber] || 0;
        newProgress[selectedDifficulty][currentLevelData.levelNumber] = Math.max(currentBest, totalStars);
        return newProgress;
    });
    
    setCompletionData(fullCompletionData);
    setAppState('level_complete');
    audioControls.stopBackgroundMusic();

  }, [currentLevelData, selectedDifficulty, inventory, playerProgress, totalFireflies, unlockedAchievements, playerUpgrades, endlessRunData, handleEndlessLevelComplete, audioControls]);

  const handleBuyUpgrade = useCallback((key: UpgradeKey, cost: number) => {
    setTotalFireflies(f => f - cost);
    const newUpgrades = {...playerUpgrades, [key]: (playerUpgrades[key] || 0) + 1 };
    setPlayerUpgrades(newUpgrades);
    
    const newlyUnlockedFromUpgrade: Achievement[] = [];

    for (const achievement of achievementsList) {
        if (!unlockedAchievements[achievement.id]) {
             if (achievement.id === 'upgraded' || achievement.id === 'maxed_out') {
                if (achievement.check({}, playerProgress, inventory, totalFireflies - cost, newUpgrades)) {
                    newlyUnlockedFromUpgrade.push(achievement);
                }
            }
        }
    }

    if (newlyUnlockedFromUpgrade.length > 0) {
        setUnlockedAchievements(prevUnlocked => {
            const newAchievements = { ...prevUnlocked };
            for (const ach of newlyUnlockedFromUpgrade) {
                newAchievements[ach.id] = { unlockedAt: new Date().toISOString() };
            }
            return newAchievements;
        });
        setUnclaimedAchievements(prev => {
            const newIds = newlyUnlockedFromUpgrade.map(ach => ach.id);
            return [...new Set([...prev, ...newIds])];
        });
    }

  }, [playerUpgrades, totalFireflies, inventory, playerProgress, unlockedAchievements]);
  
  const handleClaimAchievement = useCallback((achievementId: string) => {
    const achievement = achievementsList.find(a => a.id === achievementId);
    if (!achievement || !unclaimedAchievements.includes(achievementId)) return;

    setTotalFireflies(prev => prev + achievement.reward);
    setUnclaimedAchievements(prev => prev.filter(id => id !== achievementId));
    audioControls.playClick();
  }, [unclaimedAchievements, audioControls]);

  const handleReplay = useCallback(() => { if (currentLevelData) { handleSelectLevel(currentLevelData.levelNumber); } }, [currentLevelData, handleSelectLevel]);
  const handleNextLevel = useCallback(() => { if (currentLevelData && selectedDifficulty) { const nextLevel = currentLevelData.levelNumber + 1; if (nextLevel <= levelsByDifficulty[selectedDifficulty].length) { handleSelectLevel(nextLevel); } else { setAppState('level_select'); } } }, [currentLevelData, selectedDifficulty, handleSelectLevel]);

  const renderState = () => {
    switch (appState) {
      case 'start_screen':
        return <StartScreen 
            onPlay={() => setAppState('difficulty_select')}
            onOpenShop={() => setAppState('shop')}
            onOpenBackpack={() => setAppState('upgrades')}
            onOpenStickers={() => setAppState('achievements')}
            onOpenJournal={() => setAppState('settings')}
            playClick={audioControls.playClick}
            totalFireflies={totalFireflies}
            unclaimedAchievementsCount={unclaimedAchievements.length}
        />;
      case 'difficulty_select':
        return <DifficultySelectScreen 
            playerProgress={playerProgress}
            onSelectDifficulty={handleSelectDifficulty}
            onStartTutorial={handleStartTutorial}
            onStartEndlessRun={handleStartEndlessRun}
            playClick={audioControls.playClick} 
            totalFireflies={totalFireflies}
            isDailyRewardAvailable={isDailyRewardAvailable}
            onClaimDailyReward={handleClaimDailyReward}
            onBack={handleBackToStart}
        />;
      
      case 'level_select':
        if (!selectedDifficulty) return null; // Fallback
        return <LevelSelectScreen 
            difficulty={selectedDifficulty} playerProgress={playerProgress[selectedDifficulty] || {}} onSelectLevel={handleSelectLevel} 
            onBack={handleBackToDifficultySelect} playClick={audioControls.playClick} totalFireflies={totalFireflies}
        />;

      case 'preview':
        if (!currentLevelData) return null;
        return <MazePreviewScreen 
            {...currentLevelData} onStart={handleStartPreview} onBack={handleBackToLevelSelect} playClick={audioControls.playClick}
        />;
        
      case 'playing':
      case 'endless_playing':
        if (!currentLevelData) return null;
        return <GameScreen
            {...currentLevelData} 
            isEndlessMode={appState === 'endless_playing'}
            depth={endlessRunData.depth}
            onGameFinish={handleGameFinish} 
            onExitToMainMenu={handleExitToMainMenu} 
            onRestart={handleReplay}
            onExitToLevelSelect={handleBackToLevelSelect} 
            onEndRun={handleEndEndlessRun}
            audioControls={audioControls} 
            settings={settings} 
            inventory={inventory}
            onItemUsed={handleItemUsed} 
            totalFireflies={totalFireflies} 
            onFireflyUsed={handleFireflyUsed} 
            isPaused={isPaused} 
            setIsPaused={setIsPaused} 
            playerUpgrades={playerUpgrades}
        />;

       case 'level_complete':
        if (!completionData || !currentLevelData || !selectedDifficulty) return null;
        const levelConfig = levelsByDifficulty[selectedDifficulty].find(l => l.level === currentLevelData.levelNumber)!;
         return <LevelCompleteScreen
            {...completionData} moveLimit={levelConfig.starMoveLimit} onNextLevel={handleNextLevel} onReplay={handleReplay}
            onGoHome={handleBackToLevelSelect} isLastLevel={completionData.levelNumber === levelsByDifficulty[selectedDifficulty].length}
            playClick={audioControls.playClick}
          />;
        
      case 'endless_complete':
        if (!endlessCompletionData) return null;
        return <EndlessCompleteScreen 
            maxDepth={endlessCompletionData.maxDepth}
            totalFireflies={endlessCompletionData.totalFireflies}
            onRestart={handleStartEndlessRun}
            onMainMenu={handleExitToMainMenu}
            playClick={audioControls.playClick}
        />

      case 'tutorial':
        return <TutorialScreen audioControls={audioControls} settings={settings} onExitToMainMenu={handleExitToMainMenu} />;

      case 'settings':
        return <SettingsScreen settings={settings} onSettingsChange={setSettings} onClose={handleBackToStart} playClick={audioControls.playClick} />;

      case 'shop':
        return <ShopScreen totalFireflies={totalFireflies} inventory={inventory} onBuyItem={(item, cost) => { setTotalFireflies(f => f - cost); setInventory(i => ({...i, [item]: i[item] + 1})); }} onClose={handleBackToStart} playClick={audioControls.playClick} />;

      case 'achievements':
        return <AchievementsScreen 
            unlockedAchievements={unlockedAchievements} 
            unclaimedAchievements={unclaimedAchievements}
            onClaimAchievement={handleClaimAchievement}
            onClose={handleBackToStart} 
            playClick={audioControls.playClick} 
        />;

      case 'upgrades':
        return <UpgradesScreen totalFireflies={totalFireflies} upgrades={playerUpgrades} onBuyUpgrade={handleBuyUpgrade} onClose={handleBackToStart} playClick={audioControls.playClick} />;

      default:
        return <StartScreen 
            onPlay={() => setAppState('difficulty_select')}
            onOpenShop={() => setAppState('shop')}
            onOpenBackpack={() => setAppState('upgrades')}
            onOpenStickers={() => setAppState('achievements')}
            onOpenJournal={() => setAppState('settings')}
            playClick={audioControls.playClick}
            totalFireflies={totalFireflies}
            unclaimedAchievementsCount={unclaimedAchievements.length}
        />;
    }
  };
  
  return (
    <div className="h-full w-full overflow-hidden">
      <div key={appState} className="animate-content-fade-in h-full w-full">
        {renderState()}
      </div>
    </div>
  );
};

export default App;