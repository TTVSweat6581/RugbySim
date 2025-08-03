import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import * as THREE from "three";

export type GameState = "ready" | "playing" | "ended";
export type GameMode = "menu" | "quick-match" | "tournament" | "training" | "multiplayer" | "customize" | "career" | "team-selection";

interface PlayerStats {
  tries: number;
  kicks: number;
  passes: number;
  tackles: number;
  distance: number;
  rucks: number;
  lineouts: number;
  scrums: number;
  handling: number;
  fitness: number;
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
  
  // Team selection
  selectedHomeTeam?: string;
  selectedAwayTeam?: string;
  homeTeamName: string;
  awayTeamName: string;
  homeTeamColor: string;
  awayTeamColor: string;
  gameTimer: number;
  matchDuration: number; // Duration in seconds for each match
  homeScore: number;
  awayScore: number;
  tournament: TournamentState;
  resetMessage: string; // Message to show during reset
  
  // Player state
  playerPosition: THREE.Vector3;
  playerRotation: number;
  playerStats: PlayerStats;
  
  // Ball state
  ballPosition: THREE.Vector3;
  hasBall: boolean;
  ballCarrier: string | null; // Track who has the ball
  ballVelocity: THREE.Vector3;
  ballInAir: boolean;
  
  // Try scoring state
  canScore: boolean;
  lastTryTime: number;
  
  // Conversion kick state
  awaitingConversion: boolean;
  conversionTeePosition: THREE.Vector3;
  conversionAttempted: boolean;
  
  // Ruck state
  ruckActive: boolean;
  ruckPosition: THREE.Vector3;
  ruckTimer: number;
  playersInRuck: string[];
  playerInRuck: boolean;
  
  // Kick power system
  kickCharging: boolean;
  kickPower: number;
  
  // Weather system
  weatherType: 'sunny' | 'rainy' | 'windy';
  weatherIntensity: number;
  
  // Camera system
  cameraMode: 'follow' | 'first-person' | 'overhead' | 'sideline';
  cameraRotation: THREE.Vector2;
  
  // Injury system
  injuredPlayers: string[];
  
  // Referee state
  lastPenalty: string | null;
  penaltyTime: number;
  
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
  setBallVelocity: (velocity: THREE.Vector3) => void;
  setHasBall: (has: boolean, carrier?: string) => void;
  updateTimer: (delta: number) => void;
  scorePoints: (team: "home" | "away", points: number) => void;
  incrementStat: (stat: keyof PlayerStats) => void;
  changeWeather: () => void;
  addInjury: (playerId: string) => void;
  callPenalty: (reason: string) => void;
  setCanScore: (canScore: boolean) => void;
  attemptTry: () => boolean;
  setRuckActive: (active: boolean, position?: THREE.Vector3) => void;
  updateRuck: (delta: number) => void;
  joinRuck: () => void;
  leaveRuck: () => void;
  startKickCharging: () => void;
  releaseKick: (direction: THREE.Vector3) => void;
  updateBallPhysics: (delta: number) => void;
  passToTeammate: (direction: THREE.Vector3) => void;
  
  // Conversion kick actions
  startConversion: (tryPosition: THREE.Vector3) => void;
  attemptConversion: () => boolean;
  skipConversion: () => void;
  
  // Camera actions
  setCameraMode: (mode: 'follow' | 'first-person' | 'overhead' | 'sideline') => void;
  setCameraRotation: (rotation: THREE.Vector2) => void;
  setPlayerRotation: (rotation: number) => void;
  
  // Team selection actions
  setSelectedTeams: (homeTeamId: string, awayTeamId: string) => void;
  setTeamNames: (homeName: string, awayName: string) => void;
  setTeamColors: (homeColor: string, awayColor: string) => void;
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
    
    // Team selection defaults
    selectedHomeTeam: undefined,
    selectedAwayTeam: undefined,
    homeTeamName: "Home Team",
    awayTeamName: "Away Team", 
    homeTeamColor: "#0066CC",
    awayTeamColor: "#CC0000",
    
    playerPosition: new THREE.Vector3(-40, 1, 0),
    playerRotation: 0,
    playerStats: {
      tries: 0,
      kicks: 0,
      passes: 0,
      tackles: 0,
      distance: 0,
      rucks: 0,
      lineouts: 0,
      scrums: 0,
      handling: 100,
      fitness: 100,
    },
    
    ballPosition: new THREE.Vector3(-38, 0.5, 0),
    ballVelocity: new THREE.Vector3(0, 0, 0),
    ballInAir: false,
    hasBall: true,
    ballCarrier: "player",
    canScore: false,
    lastTryTime: 0,
    
    // Conversion kick initialization
    awaitingConversion: false,
    conversionTeePosition: new THREE.Vector3(0, 0.5, 0),
    conversionAttempted: false,
    ruckActive: false,
    ruckPosition: new THREE.Vector3(0, 0, 0),
    ruckTimer: 0,
    playersInRuck: [],
    playerInRuck: false,
    kickCharging: false,
    kickPower: 0,
    
    // Enhanced features
    weatherType: 'sunny',
    weatherIntensity: 0.3,
    injuredPlayers: [],
    lastPenalty: null,
    penaltyTime: 0,
    
    // Camera system initialization
    cameraMode: 'follow',
    cameraRotation: new THREE.Vector2(0, 0),
    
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
        distance: 0,
        rucks: 0,
        lineouts: 0,
        scrums: 0,
        handling: 100,
        fitness: 100,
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
    
    setBallVelocity: (velocity) => set({ ballVelocity: velocity }),
    
    setHasBall: (has, carrier) => set({ hasBall: has, ballCarrier: carrier || null }),
    
    updateTimer: (delta) => {
      const { gameTimer, gameState, matchDuration } = get();
      if (gameState === "playing") {
        // Slow down timer by 20x (delta / 20) so 1 second takes 20 real seconds
        const newTime = gameTimer + (delta / 20);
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
        const tryPosition = playerPosition.clone();
        
        set((state) => ({
          homeScore: state.homeScore + 5,
          canScore: false,
          lastTryTime: currentTime,
          playerStats: {
            ...state.playerStats,
            tries: state.playerStats.tries + 1,
          },
        }));
        console.log("TRY SCORED! +5 points - Conversion kick available!");
        
        // Start conversion kick phase
        get().startConversion(tryPosition);
        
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
    
    // Ball physics and interaction
    updateBallPhysics: (delta) => {
      const { ballPosition, ballVelocity, ballInAir } = get();
      if (ballInAir) {
        const newPosition = ballPosition.clone();
        const newVelocity = ballVelocity.clone();
        
        // Apply gravity and movement
        newVelocity.y -= 9.81 * delta; // Gravity
        newPosition.add(newVelocity.clone().multiplyScalar(delta));
        
        // Ground collision
        if (newPosition.y <= 0.5) {
          newPosition.y = 0.5;
          newVelocity.multiplyScalar(0.6); // Bounce reduction
          newVelocity.y = Math.abs(newVelocity.y) * 0.3; // Bounce up
          
          // Stop if velocity is low
          if (newVelocity.length() < 2) {
            set({ ballInAir: false, ballVelocity: new THREE.Vector3(0, 0, 0) });
          }
        }
        
        set({ ballPosition: newPosition, ballVelocity: newVelocity });
      }
    },
    
    // Passing to teammates
    passToTeammate: (direction) => {
      const { hasBall, ballCarrier, playerPosition } = get();
      if (hasBall && ballCarrier === "player") {
        const passVelocity = direction.clone().normalize().multiplyScalar(15);
        passVelocity.y = 2; // Arc for the pass
        
        set({
          ballVelocity: passVelocity,
          ballInAir: true,
          hasBall: false,
          ballCarrier: null
        });
        
        console.log("Ball passed to teammate!");
      }
    },
    
    // Kick system with power
    startKickCharging: () => {
      set({ kickCharging: true, kickPower: 0 });
    },
    
    releaseKick: (direction) => {
      const { kickCharging, kickPower, hasBall, ballCarrier } = get();
      if (kickCharging && hasBall && ballCarrier === "player") {
        const power = Math.min(kickPower, 100); // Max power 100
        const kickVelocity = direction.clone().normalize().multiplyScalar(power * 0.3);
        kickVelocity.y = power * 0.1; // Higher kicks with more power
        
        set({
          ballVelocity: kickVelocity,
          ballInAir: true,
          hasBall: false,
          ballCarrier: null,
          kickCharging: false,
          kickPower: 0
        });
        
        console.log(`Ball kicked with ${power}% power!`);
      }
    },
    
    // Ruck participation
    joinRuck: () => {
      const { ruckActive, playerPosition, ruckPosition } = get();
      if (ruckActive && playerPosition.distanceTo(ruckPosition) < 3) {
        set((state) => ({
          playerInRuck: true,
          playersInRuck: [...state.playersInRuck, "player"]
        }));
        console.log("🤼 PLAYER JOINED THE RUCK!");
      }
    },
    
    leaveRuck: () => {
      set((state) => ({
        playerInRuck: false,
        playersInRuck: state.playersInRuck.filter(p => p !== "player")
      }));
    },
    
    changeWeather: () => {
      const weathers: ('sunny' | 'rainy' | 'windy')[] = ['sunny', 'rainy', 'windy'];
      const currentWeather = get().weatherType;
      const availableWeathers = weathers.filter(w => w !== currentWeather);
      const newWeather = availableWeathers[Math.floor(Math.random() * availableWeathers.length)];
      
      set({ 
        weatherType: newWeather,
        weatherIntensity: 0.3 + Math.random() * 0.4 
      });
      console.log(`Weather changed to ${newWeather}!`);
    },
    
    addInjury: (playerId) => {
      set(state => ({
        injuredPlayers: [...state.injuredPlayers, playerId]
      }));
      console.log(`Player ${playerId} is injured!`);
    },
    
    callPenalty: (reason) => {
      set({ 
        lastPenalty: reason,
        penaltyTime: Date.now()
      });
      console.log(`Penalty called: ${reason}`);
    },
    
    // Team selection actions
    setSelectedTeams: (homeTeamId: string, awayTeamId: string) => {
      set({ 
        selectedHomeTeam: homeTeamId, 
        selectedAwayTeam: awayTeamId 
      });
    },
    
    setTeamNames: (homeName: string, awayName: string) => {
      set({ 
        homeTeamName: homeName, 
        awayTeamName: awayName 
      });
    },
    
    setTeamColors: (homeColor: string, awayColor: string) => {
      set({ 
        homeTeamColor: homeColor, 
        awayTeamColor: awayColor 
      });
    },
    
    // Conversion kick functions
    startConversion: (tryPosition: THREE.Vector3) => {
      // Position the tee directly in front of the goal posts (center field, halfway line)
      const teePosition = new THREE.Vector3(0, 0.5, 0);
      
      set({
        awaitingConversion: true,
        conversionTeePosition: teePosition,
        conversionAttempted: false,
        ballPosition: teePosition,
        playerPosition: new THREE.Vector3(-8, 1, 0), // Position player directly behind ball, facing goal posts
        hasBall: true,
        ballCarrier: "player",
        resetMessage: "CONVERSION KICK! You're positioned in front of the goal posts. Press K to kick for 2 points!"
      });
      
      console.log("Conversion kick ready! Press K to attempt.");
    },
    
    attemptConversion: () => {
      const { awaitingConversion, conversionAttempted, kickPower } = get();
      
      if (!awaitingConversion || conversionAttempted) return false;
      
      // Set conversion as attempted
      set({ conversionAttempted: true });
      
      // Calculate success based on kick power and some randomness
      const powerFactor = kickPower / 100; // 0 to 1
      const accuracy = 0.3 + (powerFactor * 0.5); // 30% base + up to 50% from power
      const randomFactor = Math.random();
      const successful = randomFactor < accuracy;
      
      if (successful) {
        set((state) => ({
          homeScore: state.homeScore + 2,
          playerStats: {
            ...state.playerStats,
            kicks: state.playerStats.kicks + 1,
          },
          resetMessage: "🎯 CONVERSION SUCCESSFUL! +2 points"
        }));
        console.log("🎯 CONVERSION SUCCESSFUL! +2 points");
      } else {
        set({ resetMessage: "❌ CONVERSION MISSED!" });
        console.log("❌ CONVERSION MISSED!");
      }
      
      // Show result message briefly, then reset the game
      setTimeout(() => {
        const currentState = get();
        set({
          gameState: "playing", // Resume playing
          playerPosition: new THREE.Vector3(-40, 1, 0),
          ballPosition: new THREE.Vector3(-38, 0.5, 0),
          hasBall: true,
          ballCarrier: "player",
          canScore: false,
          awaitingConversion: false,
          conversionAttempted: false,
          kickCharging: false,
          kickPower: 0,
          resetMessage: "", // Clear the message
          // Keep scores, timer, and game state
          gameTimer: currentState.gameTimer,
          gameMode: currentState.gameMode,
          homeScore: currentState.homeScore,
          awayScore: currentState.awayScore,
          tournament: currentState.tournament,
          playerStats: currentState.playerStats
        });
      }, 2500); // Show message for 2.5 seconds
      
      return successful;
    },
    
    skipConversion: () => {
      console.log("Conversion skipped");
      const currentState = get();
      set({
        gameState: "ready", 
        gameTimer: currentState.gameTimer,
        playerPosition: new THREE.Vector3(-40, 1, 0),
        ballPosition: new THREE.Vector3(-38, 0.5, 0),
        hasBall: true,
        ballCarrier: "player",
        canScore: false,
        awaitingConversion: false,
        conversionAttempted: false,
        resetMessage: "",
        gameMode: currentState.gameMode,
        homeScore: currentState.homeScore,
        awayScore: currentState.awayScore,
        tournament: currentState.tournament,
        playerStats: currentState.playerStats
      });
    },
    
    // Camera actions
    setCameraMode: (mode) => set({ cameraMode: mode }),
    
    setCameraRotation: (rotation) => set({ cameraRotation: rotation }),
    
    setPlayerRotation: (rotation) => set({ playerRotation: rotation }),
  }))
);

// Auto-update timer and ball physics
setInterval(() => {
  const store = useRugby.getState();
  if (store.gameState === "playing") {
    store.updateTimer(1);
    store.updateBallPhysics(1/60); // 60 FPS physics
    
    // Update kick power if charging
    if (store.kickCharging) {
      const newPower = Math.min(store.kickPower + 2, 100);
      useRugby.setState({ kickPower: newPower });
    }
  }
}, 1000 / 60); // 60 FPS updates
