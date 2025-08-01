import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import * as THREE from "three";

export type GameState = "ready" | "playing" | "ended";

interface PlayerStats {
  tries: number;
  kicks: number;
  passes: number;
  tackles: number;
}

interface RugbyState {
  gameState: GameState;
  gameTimer: number;
  homeScore: number;
  awayScore: number;
  
  // Player state
  playerPosition: THREE.Vector3;
  playerStats: PlayerStats;
  
  // Ball state
  ballPosition: THREE.Vector3;
  hasBall: boolean;
  
  // Try scoring state
  canScore: boolean;
  lastTryTime: number;
  
  // Actions
  startGame: () => void;
  endGame: () => void;
  restartGame: () => void;
  setPlayerPosition: (position: THREE.Vector3) => void;
  setBallPosition: (position: THREE.Vector3) => void;
  setHasBall: (has: boolean) => void;
  updateTimer: (delta: number) => void;
  scorePoints: (team: "home" | "away", points: number) => void;
  incrementStat: (stat: keyof PlayerStats) => void;
  setCanScore: (canScore: boolean) => void;
  attemptTry: () => boolean;
}

export const useRugby = create<RugbyState>()(
  subscribeWithSelector((set, get) => ({
    gameState: "ready",
    gameTimer: 0,
    homeScore: 0,
    awayScore: 0,
    
    playerPosition: new THREE.Vector3(-40, 1, 0),
    playerStats: {
      tries: 0,
      kicks: 0,
      passes: 0,
      tackles: 0,
    },
    
    ballPosition: new THREE.Vector3(-38, 0.5, 0),
    hasBall: true,
    canScore: false,
    lastTryTime: 0,
    
    startGame: () => set({ gameState: "playing" }),
    
    endGame: () => set({ gameState: "ended" }),
    
    restartGame: () => set({
      gameState: "ready",
      gameTimer: 0,
      homeScore: 0,
      awayScore: 0,
      playerPosition: new THREE.Vector3(-40, 1, 0),
      ballPosition: new THREE.Vector3(-38, 0.5, 0),
      hasBall: true,
      canScore: false,
      lastTryTime: 0,
      playerStats: {
        tries: 0,
        kicks: 0,
        passes: 0,
        tackles: 0,
      },
    }),
    
    setPlayerPosition: (position) => {
      set({ playerPosition: position });
      
      // Check if player is in try zone and can score
      const { canScore } = get();
      if (position.x > 45 && !canScore) {
        set({ canScore: true });
        console.log("In try zone! Press E to score a try!");
      } else if (position.x <= 45 && canScore) {
        set({ canScore: false });
      }
    },
    
    setBallPosition: (position) => set({ ballPosition: position }),
    
    setHasBall: (has) => set({ hasBall: has }),
    
    updateTimer: (delta) => {
      const { gameTimer, gameState } = get();
      if (gameState === "playing") {
        const newTime = gameTimer + delta;
        set({ gameTimer: newTime });
        
        // End game after 5 minutes (300 seconds)
        if (newTime >= 300) {
          set({ gameState: "ended" });
        }
      }
    },
    
    scorePoints: (team, points) => {
      if (team === "home") {
        set((state) => ({ homeScore: state.homeScore + points }));
      } else {
        set((state) => ({ awayScore: state.awayScore + points }));
      }
    },
    
    incrementStat: (stat) => {
      set((state) => ({
        playerStats: {
          ...state.playerStats,
          [stat]: state.playerStats[stat] + 1,
        },
      }));
    },
    
    setCanScore: (canScore) => set({ canScore }),
    
    attemptTry: () => {
      const { canScore, hasBall, playerPosition, lastTryTime } = get();
      const currentTime = Date.now();
      
      // Check if player can score (in try zone, has ball, and cooldown passed)
      if (canScore && hasBall && playerPosition.x > 45 && currentTime - lastTryTime > 3000) {
        set((state) => ({
          homeScore: state.homeScore + 5,
          canScore: false,
          lastTryTime: currentTime,
          playerStats: {
            ...state.playerStats,
            tries: state.playerStats.tries + 1,
          },
        }));
        console.log("TRY SCORED! +5 points");
        return true;
      }
      return false;
    },
  }))
);

// Auto-update timer
setInterval(() => {
  const store = useRugby.getState();
  if (store.gameState === "playing") {
    store.updateTimer(1);
  }
}, 1000);
