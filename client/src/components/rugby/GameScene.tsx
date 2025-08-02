import { useEffect } from "react";
import { RugbyField } from "./RugbyField";
import { Player } from "./Player";
import { Ball } from "./Ball";
import { AIPlayer } from "./AIPlayer";
import { Camera } from "./Camera";
import { Ruck } from "./Ruck";
import { MainMenu } from "./MainMenu";
import { TournamentUI } from "./TournamentUI";
import { Stadium } from "./Stadium";
import { Weather } from "./Weather";
import { Referee } from "./Referee";
import { EnhancedStadium } from "./EnhancedStadium";
import { TrainingMode } from "./TrainingMode";
import { RugbyTechniques, RugbyTechniqueUI } from "./RugbyTechniques";
import { RugbyPhysicsSystem } from "./RugbyPhysics";
import { RugbyKeyControls } from "./RugbyKeyControls";
import { TeamSelection } from "./TeamSelection";
import { PerformanceOptimizer } from "./PerformanceOptimizer";
import { GameplayEnhancements, PredictiveAI, NetworkOptimization } from "./GameplayEnhancements";
import { BugFixes, MemoryLeakPrevention, PerformanceMonitor } from "./BugFixes";
import { QuickOptimizations, SimplePerformanceMonitor } from "./QuickOptimizations";
import { useRugby } from "../../lib/stores/useRugby";
import { useAudio } from "../../lib/stores/useAudio";
import { getPositionForNumber } from "../../lib/rugbyPositions";

// Helper functions to get initial positions
function getHomePositionForNumber(number: number): [number, number, number] {
  const pos = getPositionForNumber(number, "home");
  return [pos.x, pos.y, pos.z];
}

function getAwayPositionForNumber(number: number): [number, number, number] {
  const pos = getPositionForNumber(number, "away");
  return [pos.x, pos.y, pos.z];
}

export function GameScene() {
  const { 
    gameState, 
    gameMode, 
    startGame, 
    weatherType, 
    weatherIntensity,
    setGameMode,
    setSelectedTeams,
    setTeamNames,
    setTeamColors,
    startQuickMatch
  } = useRugby();
  const { backgroundMusic, isMuted } = useAudio();
  
  console.log(`🎮 GameScene rendering - Mode: ${gameMode}, State: ${gameState}`);

  // Start background music when game starts
  useEffect(() => {
    if (gameState === 'playing' && backgroundMusic && !isMuted) {
      backgroundMusic.play().catch(console.log);
    }
  }, [gameState, backgroundMusic, isMuted]);

  // Auto-start the game when ready (but not in menu mode)
  useEffect(() => {
    if (gameState === 'ready' && gameMode !== 'menu') {
      startGame();
    }
  }, [gameState, gameMode, startGame]);

  // Team selection handler
  const handleTeamSelected = (homeTeam: any, awayTeam: any) => {
    setSelectedTeams(homeTeam.id, awayTeam.id);
    setTeamNames(homeTeam.name, awayTeam.name);
    setTeamColors(homeTeam.primaryColor, awayTeam.primaryColor);
    startQuickMatch();
  };

  // Show team selection screen
  if (gameMode === "team-selection") {
    return (
      <TeamSelection 
        onTeamSelected={handleTeamSelected}
        onBack={() => setGameMode("menu")}
      />
    );
  }

  return (
    <>
      {gameMode !== "menu" && (
        <>
          {/* Lighting */}
          <ambientLight intensity={0.4} />
          <directionalLight
            position={[10, 20, 5]}
            intensity={1}
            castShadow
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
            shadow-camera-far={50}
            shadow-camera-left={-20}
            shadow-camera-right={20}
            shadow-camera-top={20}
            shadow-camera-bottom={-20}
          />

          {/* Game Objects */}
          <RugbyField />
          <Player />
          <Ball />
          <Ruck />
          <Stadium />
          <Referee />
          <Weather type={weatherType} intensity={weatherIntensity} />
          <TrainingMode />
          <RugbyTechniques />
          <RugbyPhysicsSystem />
          
          {/* Performance & Bug Fix Systems */}
          <PerformanceOptimizer />
          <GameplayEnhancements />
          <PredictiveAI />
          <NetworkOptimization />
          <BugFixes />
          <MemoryLeakPrevention />
          <PerformanceMonitor />
          <QuickOptimizations />
          <SimplePerformanceMonitor />
          
          {/* Home Team (Player's Team) - 14 AI teammates */}
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map(number => (
            <AIPlayer
              key={`home-${number}`}
              id={`home-${number}`}
              position={getHomePositionForNumber(number)}
              team="player"
              color="#0066ff"
              rugbyNumber={number}
            />
          ))}
          
          {/* Away Team (Opponents) - 15 AI players */}
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map(number => (
            <AIPlayer
              key={`away-${number}`}
              id={`away-${number}`}
              position={getAwayPositionForNumber(number)}
              team="opponent"
              color="#ff0000"
              rugbyNumber={number}
            />
          ))}

          <Camera />
        </>
      )}
    </>
  );
}
