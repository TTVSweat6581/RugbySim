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
      playerStats: {
        tries: 0,
        kicks: 0,
        passes: 0,
        tackles: 0,
      },
    }),
    
    setPlayerPosition: (position) => {
      set({ playerPosition: position });
      
      // Check for try scoring
      if (position.x > 45) {
        const { homeScore, scorePoints, incrementStat } = get();
        scorePoints("home", 5);
        incrementStat("tries");
        console.log("TRY SCORED!");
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
  }))
);

// Auto-update timer
setInterval(() => {
  const store = useRugby.getState();
  if (store.gameState === "playing") {
    store.updateTimer(1);
  }
}, 1000);
