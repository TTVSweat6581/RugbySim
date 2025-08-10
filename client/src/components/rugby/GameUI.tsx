import React from "react";
import { useRugby } from "../../lib/stores/useRugby";
import { useAudio } from "../../lib/stores/useAudio";

export function GameUI() {
  const { 
    gameState,
    gameMode,
    canScore,
    hasBall,
    ruckActive,
    ballCarrier,
    playerInRuck,
    kickCharging,
    kickPower,
    restartGame,
    setGameMode,
    resetMessage,
    homeTeamName,
    awayTeamName,
    homeScore,
    awayScore,
    awaitingConversion,
    skipConversion,
    conversionAttempted // Assuming this state variable is added to track conversion attempts
  } = useRugby();

  const { toggleMute, isMuted } = useAudio();

  return (
    <>
      <div className="absolute inset-0 pointer-events-none">
        {/* Controls Guide - Bottom Right */}
        <div className="absolute bottom-4 right-4 bg-black/70 text-white p-4 rounded-lg pointer-events-auto">
          <h3 className="font-bold mb-2">Controls</h3>
          <div className="text-sm space-y-1">
            <div>WASD / Arrows: Move</div>
            <div>Space: Sprint</div>
            <div className="text-green-400">J: Pass to teammate</div>
            <div className="text-orange-400">K: Hold to charge kick power{awaitingConversion ? " (CONVERSION)" : ""}</div>
            <div>L: Tackle / Join ruck</div>
            {awaitingConversion ? (
              <div className="text-yellow-400 font-bold">
                K: Conversion Kick (READY!)
              </div>
            ) : (
              <div className={canScore && hasBall ? "text-yellow-400 font-bold" : ""}>
                E: Score Try {canScore && hasBall ? "(READY!)" : ""}
              </div>
            )}
          </div>
          <div className="text-xs mt-2 text-gray-300">
            {awaitingConversion ? (
              <>
                You're positioned for conversion kick!<br/>
                Hold K to charge, release to kick for 2 points<br/>
                Game will reset after kick attempt
              </>
            ) : (
              <>
                Get to the try zone with the ball to score!<br/>
                W/S: Walk/run forward/backward in look direction<br/>
                A/D: Strafe left/right relative to look direction<br/>
                Shift: Sprint (run faster with more dynamic movement)<br/>
                Use 1-4 keys to switch camera views<br/>
                Hold left mouse to look around, scroll to zoom
              </>
            )}
          </div>

          {/* Score display */}
          <div className="mt-3 text-center bg-gray-900/50 rounded p-2">
            <div className="text-lg font-bold">
              {homeTeamName} {homeScore} - {awayScore} {awayTeamName}
            </div>
          </div>

          {/* Real-time status indicators */}
          {awaitingConversion && (
            <div className="text-sm mt-2 text-yellow-400 font-bold bg-black/50 p-2 rounded">
              🎯 CONVERSION KICK READY!<br/>
              Hold K to charge, release to kick
              <button 
                onClick={skipConversion} 
                className="block mt-1 text-xs text-gray-400 hover:text-white"
              >
                (Press here to skip)
              </button>
            </div>
          )}
          {kickCharging && (
            <div className="text-sm mt-2 text-orange-400 font-bold">
              {awaitingConversion ? "CONVERSION" : "KICK"} POWER: {Math.round(kickPower)}%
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

          {/* Quick restart button */}
          <div className="mt-3 pt-3 border-t border-gray-600">
            <button
              onClick={restartGame}
              className="px-3 py-1 bg-green-600 hover:bg-green-700 rounded text-xs mr-2"
            >
              Restart
            </button>
            <button
              onClick={toggleMute}
              className="px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded text-xs"
            >
              {isMuted ? '🔇' : '🔊'}
            </button>
          </div>
        </div>

        {/* Conversion Result Message */}
        {resetMessage && (
          <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50">
            <div className="bg-black bg-opacity-90 text-white text-3xl font-bold px-8 py-6 rounded-lg border-2 border-yellow-400 text-center shadow-2xl">
              <div className="text-5xl mb-2">
                {resetMessage.includes('SUCCESSFUL') ? '🎯' : '❌'}
              </div>
              <div>{resetMessage}</div>
            </div>
          </div>
        )}

        {/* Game Over Screen for Quick Match */}
        {gameState === "ended" && gameMode === "quick-match" && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <div className="bg-black/80 text-white p-8 rounded-lg text-center">
              <h2 className="text-3xl font-bold mb-4">Match Complete!</h2>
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
      </div>
    </>
  );
}