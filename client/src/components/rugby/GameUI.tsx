import { useRugby } from "../../lib/stores/useRugby";
import { useAudio } from "../../lib/stores/useAudio";

export function GameUI() {
  const { 
    gameState, 
    playerStats, 
    gameTimer, 
    homeScore, 
    awayScore,
    restartGame,
    canScore,
    hasBall,
    ruckActive,
    ballCarrier
  } = useRugby();
  const { toggleMute, isMuted } = useAudio();

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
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
            {formatTime(gameTimer)}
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
          <div className="text-green-400">J: Pass Ball (directional)</div>
          <div>K: Kick</div>
          <div>L: Tackle</div>
          <div className={canScore && hasBall ? "text-yellow-400 font-bold" : ""}>
            E: Score Try {canScore && hasBall ? "(READY!)" : ""}
          </div>
        </div>
        <div className="text-xs mt-2 text-gray-300">
          Get to the try zone with the ball to score!
        </div>
        {ruckActive && (
          <div className="text-sm mt-2 text-orange-400 font-bold">
            RUCK ACTIVE - Wait for ball to emerge
          </div>
        )}
        {ballCarrier && ballCarrier !== "player" && (
          <div className="text-sm mt-2 text-red-400 font-bold">
            Ball Carrier: {ballCarrier} ({ballCarrier.includes("home") ? "YOUR TEAM" : "OPPONENT"})
          </div>
        )}
      </div>

      {/* Game Over Screen */}
      {gameState === 'ended' && (
        <div className="absolute inset-0 bg-black/80 flex items-center justify-center pointer-events-auto">
          <div className="bg-white p-8 rounded-lg text-center">
            <h2 className="text-3xl font-bold mb-4">Game Over!</h2>
            <div className="text-xl mb-4">
              Final Score: {homeScore} - {awayScore}
            </div>
            <div className="mb-6">
              {homeScore > awayScore ? 'You Win!' : homeScore < awayScore ? 'You Lose!' : 'Draw!'}
            </div>
            <button
              onClick={restartGame}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold"
            >
              Play Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
