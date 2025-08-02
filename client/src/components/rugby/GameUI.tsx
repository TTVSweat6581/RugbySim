import { useRugby } from "../../lib/stores/useRugby";
import { useAudio } from "../../lib/stores/useAudio";
import { AdvancedUI } from "./AdvancedUI";
import { WeatherControls } from "./WeatherControls";
import { Achievements } from "./Achievements";
import { ReplaySystem } from "./ReplaySystem";
import { RugbyTechniqueUI } from "./RugbyTechniques";

export function GameUI() {
  const { 
    gameState, 
    gameMode,
    playerStats, 
    gameTimer, 
    matchDuration,
    homeScore, 
    awayScore,
    restartGame,
    canScore,
    hasBall,
    ruckActive,
    ballCarrier,
    tournament,
    setGameMode,
    resetMessage,
    kickCharging,
    kickPower,
    playerInRuck
  } = useRugby();
  const { toggleMute, isMuted } = useAudio();

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <>
      <AdvancedUI />
      <WeatherControls />
      <Achievements />
      <ReplaySystem />
      <RugbyTechniqueUI />
      <div className="absolute inset-0 pointer-events-none">
        {/* Top HUD */}
        <div className="absolute top-4 left-4 right-4 flex justify-between items-start pointer-events-auto">
        {/* Score */}
        <div className="bg-black/70 text-white p-4 rounded-lg">
          <div className="text-2xl font-bold">
            {homeScore} - {awayScore}
          </div>
          <div className="text-sm">
            Home vs Away
          </div>
        </div>

        {/* Timer */}
        <div className="bg-black/70 text-white p-4 rounded-lg text-center">
          <div className="text-xl font-bold">
            {formatTime(Math.max(0, matchDuration - gameTimer))}
          </div>
          <div className="text-sm">
            {gameState === 'playing' ? 'Game Time' : gameState.toUpperCase()}
          </div>
        </div>

        {/* Controls */}
        <div className="bg-black/70 text-white p-2 rounded-lg">
          <button
            onClick={toggleMute}
            className="px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded mr-2"
          >
            {isMuted ? '🔇' : '🔊'}
          </button>
          <button
            onClick={restartGame}
            className="px-3 py-1 bg-green-600 hover:bg-green-700 rounded"
          >
            Restart
          </button>
        </div>
      </div>

      {/* Player Stats */}
      <div className="absolute bottom-4 left-4 bg-black/70 text-white p-4 rounded-lg pointer-events-auto">
        <h3 className="font-bold mb-2">Player Stats</h3>
        <div className="text-sm space-y-1">
          <div>Tries: {playerStats.tries}</div>
          <div>Kicks: {playerStats.kicks}</div>
          <div>Passes: {playerStats.passes}</div>
          <div>Tackles: {playerStats.tackles}</div>
        </div>
      </div>

      {/* Controls Guide */}
      <div className="absolute bottom-4 right-4 bg-black/70 text-white p-4 rounded-lg pointer-events-auto">
        <h3 className="font-bold mb-2">Controls</h3>
        <div className="text-sm space-y-1">
          <div>WASD / Arrows: Move</div>
          <div>Space: Sprint</div>
          <div className="text-green-400">J: Pass to teammate</div>
          <div className="text-orange-400">K: Hold to charge kick power</div>
          <div>L: Tackle / Join ruck</div>
          <div className={canScore && hasBall ? "text-yellow-400 font-bold" : ""}>
            E: Score Try {canScore && hasBall ? "(READY!)" : ""}
          </div>
        </div>
        <div className="text-xs mt-2 text-gray-300">
          Get to the try zone with the ball to score!
        </div>
        
        {/* Feature Status Display */}
        <div className="mt-3 p-2 bg-green-900/50 rounded text-xs">
          <div className="text-green-400 font-bold">✓ ENHANCED FEATURES ACTIVE:</div>
          <div className="text-white">• Variable kick power (hold K)</div>
          <div className="text-white">• Smart passing (press J)</div>
          <div className="text-white">• Ruck participation (press L)</div>
          <div className="text-white">• AI players can pass & score</div>
          <div className="text-white">• Stadium fans cheering</div>
        </div>
        {kickCharging && (
          <div className="text-sm mt-2 text-orange-400 font-bold">
            KICK POWER: {Math.round(kickPower)}%
          </div>
        )}
        {playerInRuck && (
          <div className="text-sm mt-2 text-red-400 font-bold">
            IN RUCK - Release L to leave
          </div>
        )}
        {ruckActive && !playerInRuck && (
          <div className="text-sm mt-2 text-yellow-400 font-bold">
            RUCK ACTIVE - Press L to join
          </div>
        )}
        {ballCarrier && ballCarrier !== "player" && (
          <div className="text-sm mt-2 text-red-400 font-bold">
            Ball Carrier: {ballCarrier} ({ballCarrier.includes("home") ? "YOUR TEAM" : "OPPONENT"})
          </div>
        )}
      </div>

      {/* Game Over Screen for Quick Match */}
      {gameState === "ended" && gameMode === "quick-match" && (
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
          <div className="bg-black/80 text-white p-8 rounded-lg text-center">
            <h2 className="text-3xl font-bold mb-4">Match Complete!</h2>
            <div className="text-2xl mb-6">
              Final Score: {homeScore} - {awayScore}
            </div>
            <div className="text-xl mb-6">
              {homeScore > awayScore ? "You Win! 🏆" : "You Lose! 😔"}
            </div>
            <div className="space-x-4">
              <button
                onClick={restartGame}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
              >
                Play Again
              </button>
              <button
                onClick={() => setGameMode("menu")}
                className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded"
              >
                Main Menu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tournament Mode Info */}
      {gameMode === "tournament" && gameState === "playing" && (
        <div className="absolute top-4 left-4 bg-black/70 text-white p-3 rounded-lg pointer-events-none">
          <div className="text-sm font-bold">
            Tournament - Match {tournament.currentMatch}/{tournament.totalMatches}
          </div>
          <div className="text-xs">
            vs {tournament.opponentNames[tournament.currentMatch - 1]} | Record: {tournament.wins}-{tournament.losses}
          </div>
        </div>
      )}
      
      {/* Reset Message */}
      {resetMessage && (
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center pointer-events-none">
          <div className="bg-green-600 text-white p-8 rounded-lg text-center">
            <div className="text-4xl font-bold mb-2">🏉</div>
            <div className="text-2xl font-bold">{resetMessage}</div>
          </div>
        </div>
      )}
      </div>
    </>
  );
}
