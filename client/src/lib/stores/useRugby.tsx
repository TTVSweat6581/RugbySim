import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import * as THREE from "three";

export type GameState = "ready" | "playing" | "ended";
export type GameMode = "menu" | "quick-match" | "tournament";

interface PlayerStats {
  tries: number;
  kicks: number;
  passes: number;
  tackles: number;
}

interface TournamentState {
  currentMatch: number;
  totalMatches: number;
  wins: number;
  losses: number;
  tournamentComplete: boolean;
  opponentNames: string[];
}

interface RugbyState {
  gameState: GameState;
  gameMode: GameMode;
  gameTimer: number;
  matchDuration: number; // Duration in seconds for each match
  homeScore: number;
  awayScore: number;
  tournament: TournamentState;
  resetMessage: string; // Message to show during reset
  
  // Player state
  playerPosition: THREE.Vector3;
  playerStats: PlayerStats;
  
  // Ball state
  ballPosition: THREE.Vector3;
  hasBall: boolean;
  ballCarrier: string | null; // Track who has the ball
  
  // Try scoring state
  canScore: boolean;
  lastTryTime: number;
  
  // Ruck state
  ruckActive: boolean;
  ruckPosition: THREE.Vector3;
  ruckTimer: number;
  
  // Actions
  startGame: () => void;
  endGame: () => void;
  restartGame: () => void;
  setGameMode: (mode: GameMode) => void;
  startQuickMatch: () => void;
  startTournament: () => void;
  nextTournamentMatch: () => void;
  resetTournament: () => void;
  setPlayerPosition: (position: THREE.Vector3) => void;
  setBallPosition: (position: THREE.Vector3) => void;
  setHasBall: (has: boolean, carrier?: string) => void;
  updateTimer: (delta: number) => void;
  scorePoints: (team: "home" | "away", points: number) => void;
  incrementStat: (stat: keyof PlayerStats) => void;
  setCanScore: (canScore: boolean) => void;
  attemptTry: () => boolean;
  setRuckActive: (active: boolean, position?: THREE.Vector3) => void;
  updateRuck: (delta: number) => void;
}

export const useRugby = create<RugbyState>()(
  subscribeWithSelector((set, get) => ({
    gameState: "ready",
    gameMode: "menu",
    gameTimer: 0,
    matchDuration: 300, // 5 minutes default
    homeScore: 0,
    awayScore: 0,
    tournament: {
      currentMatch: 1,
      totalMatches: 5,
      wins: 0,
      losses: 0,
      tournamentComplete: false,
      opponentNames: ["England", "France", "Ireland", "Scotland", "Wales"],
    },
    resetMessage: "",
    
    playerPosition: new THREE.Vector3(-40, 1, 0),
    playerStats: {
      tries: 0,
      kicks: 0,
      passes: 0,
      tackles: 0,
    },
    
    ballPosition: new THREE.Vector3(-38, 0.5, 0),
    hasBall: true,
    ballCarrier: "player",
    canScore: false,
    lastTryTime: 0,
    ruckActive: false,
    ruckPosition: new THREE.Vector3(0, 0, 0),
    ruckTimer: 0,
    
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
      ballCarrier: "player",
      canScore: false,
      lastTryTime: 0,
      ruckActive: false,
      ruckPosition: new THREE.Vector3(0, 0, 0),
      ruckTimer: 0,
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
      const { canScore, ballCarrier } = get();
      if (position.x > 45 && !canScore && ballCarrier === "player") {
        set({ canScore: true });
        console.log("In try zone! Press E to score a try!");
      } else if ((position.x <= 45 || ballCarrier !== "player") && canScore) {
        set({ canScore: false });
      }
    },
    
    setBallPosition: (position) => set({ ballPosition: position }),
    
    setHasBall: (has, carrier) => set({ hasBall: has, ballCarrier: carrier || null }),
    
    updateTimer: (delta) => {
      const { gameTimer, gameState, matchDuration } = get();
      if (gameState === "playing") {
        const newTime = gameTimer + delta;
        set({ gameTimer: newTime });
        
        // End game after match duration
        if (newTime >= matchDuration) {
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
      const { canScore, hasBall, playerPosition, lastTryTime, gameMode } = get();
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
        console.log("TRY SCORED! +5 points - Game resetting...");
        
        // Show reset message
        set({ resetMessage: "TRY SCORED! Resetting in 3..." });
        
        // Countdown and reset
        setTimeout(() => set({ resetMessage: "2..." }), 500);
        setTimeout(() => set({ resetMessage: "1..." }), 1000);
        setTimeout(() => {
          const currentState = get();
          set({
            gameState: "ready",
            gameTimer: 0,
            playerPosition: new THREE.Vector3(-40, 1, 0),
            ballPosition: new THREE.Vector3(-38, 0.5, 0),
            hasBall: true,
            ballCarrier: "player",
            canScore: false,
            ruckActive: false,
            ruckPosition: new THREE.Vector3(0, 0, 0),
            ruckTimer: 0,
            resetMessage: "",
            // Keep the current scores and game mode
            gameMode: currentState.gameMode,
            matchDuration: currentState.matchDuration,
            homeScore: currentState.homeScore,
            awayScore: currentState.awayScore,
            tournament: currentState.tournament,
            playerStats: currentState.playerStats
          });
        }, 1500); // 1.5 second delay to show the score
        
        return true;
      }
      return false;
    },
    
    setRuckActive: (active, position) => {
      if (active && position) {
        set({ 
          ruckActive: true, 
          ruckPosition: position.clone(),
          ruckTimer: 0,
          hasBall: false, // Ball goes into ruck
          ballCarrier: null
        });
        console.log("RUCK FORMED!");
      } else {
        set({ ruckActive: false, ruckTimer: 0 });
      }
    },
    
    updateRuck: (delta) => {
      const { ruckActive, ruckTimer } = get();
      if (ruckActive) {
        const newTimer = ruckTimer + delta;
        set({ ruckTimer: newTimer });
        
        // Ruck lasts 3-5 seconds
        if (newTimer > 3 + Math.random() * 2) {
          // Ball emerges from ruck
          const { ruckPosition } = get();
          set({
            ruckActive: false,
            ruckTimer: 0,
            ballPosition: new THREE.Vector3(
              ruckPosition.x - 2, // Ball comes out behind ruck
              0.5,
              ruckPosition.z
            )
          });
          console.log("Ball out of ruck!");
        }
      }
    },
    
    // Game mode actions
    setGameMode: (mode) => set({ gameMode: mode }),
    
    startQuickMatch: () => set({ 
      gameMode: "quick-match",
      gameState: "ready",
      gameTimer: 0,
      matchDuration: 300, // 5 minutes for quick match
      homeScore: 0,
      awayScore: 0 
    }),
    
    startTournament: () => set({ 
      gameMode: "tournament",
      gameState: "ready",
      gameTimer: 0,
      matchDuration: 180, // 3 minutes for tournament matches
      homeScore: 0,
      awayScore: 0,
      tournament: {
        currentMatch: 1,
        totalMatches: 5,
        wins: 0,
        losses: 0,
        tournamentComplete: false,
        opponentNames: ["England", "France", "Ireland", "Scotland", "Wales"],
      }
    }),
    
    nextTournamentMatch: () => {
      const { tournament, homeScore, awayScore } = get();
      const won = homeScore > awayScore;
      const newMatch = tournament.currentMatch + 1;
      
      set({
        tournament: {
          ...tournament,
          currentMatch: newMatch,
          wins: tournament.wins + (won ? 1 : 0),
          losses: tournament.losses + (won ? 0 : 1),
          tournamentComplete: newMatch > tournament.totalMatches
        },
        gameState: "ready",
        gameTimer: 0,
        homeScore: 0,
        awayScore: 0
      });
    },
    
    resetTournament: () => set({
      tournament: {
        currentMatch: 1,
        totalMatches: 5,
        wins: 0,
        losses: 0,
        tournamentComplete: false,
        opponentNames: ["England", "France", "Ireland", "Scotland", "Wales"],
      }
    }),
  }))
);

// Auto-update timer
setInterval(() => {
  const store = useRugby.getState();
  if (store.gameState === "playing") {
    store.updateTimer(1);
  }
}, 1000);
