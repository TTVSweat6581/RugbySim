import { useRugby } from "../../lib/stores/useRugby";

export function TournamentUI() {
  const { 
    gameMode, 
    gameState, 
    tournament, 
    homeScore, 
    awayScore, 
    nextTournamentMatch, 
    setGameMode,
    restartGame 
  } = useRugby();

  if (gameMode !== "tournament") return null;

  const currentOpponent = tournament.opponentNames[tournament.currentMatch - 1];

  // Tournament completion screen
  if (tournament.tournamentComplete) {
    const tournamentWon = tournament.wins > tournament.losses;
    
    return (
      <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8 max-w-lg w-full mx-4 text-center">
          <h2 className="text-3xl font-bold mb-6">
            {tournamentWon ? "🏆 Tournament Champion!" : "Tournament Complete"}
          </h2>
          
          <div className="mb-6">
            <div className="text-6xl mb-4">
              {tournamentWon ? "🥇" : "🥈"}
            </div>
            <div className="text-xl mb-2">Final Record</div>
            <div className="text-3xl font-bold text-green-600">
              {tournament.wins} - {tournament.losses}
            </div>
          </div>

          <div className="space-y-3 mb-6">
            <button
              onClick={() => {
                setGameMode("tournament");
                restartGame();
              }}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg"
            >
              Play Tournament Again
            </button>
            <button
              onClick={() => setGameMode("menu")}
              className="w-full bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-6 rounded-lg"
            >
              Back to Menu
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Match result screen
  if (gameState === "ended") {
    const won = homeScore > awayScore;
    
    return (
      <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4 text-center">
          <h2 className="text-2xl font-bold mb-4">
            Match {tournament.currentMatch} Complete
          </h2>
          
          <div className="mb-4">
            <div className="text-lg">vs {currentOpponent}</div>
            <div className="text-3xl font-bold my-2">
              <span className={won ? "text-green-600" : "text-red-600"}>
                {homeScore}
              </span>
              {" - "}
              <span className={!won ? "text-green-600" : "text-red-600"}>
                {awayScore}
              </span>
            </div>
            <div className={`text-xl font-bold ${won ? "text-green-600" : "text-red-600"}`}>
              {won ? "Victory!" : "Defeat"}
            </div>
          </div>

          <div className="mb-6 p-4 bg-gray-100 rounded">
            <div className="text-sm mb-2">Tournament Progress</div>
            <div className="text-lg">
              Match {tournament.currentMatch} of {tournament.totalMatches}
            </div>
            <div className="text-sm mt-1">
              Record: {tournament.wins + (won ? 1 : 0)} - {tournament.losses + (won ? 0 : 1)}
            </div>
          </div>

          <button
            onClick={nextTournamentMatch}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg"
          >
            {tournament.currentMatch < tournament.totalMatches ? "Next Match" : "View Results"}
          </button>
        </div>
      </div>
    );
  }

  // Pre-match screen
  if (gameState === "ready") {
    return (
      <div className="absolute top-4 left-4 bg-black/70 text-white p-4 rounded-lg pointer-events-auto z-10">
        <h3 className="font-bold text-lg mb-2">Tournament Mode</h3>
        <div className="space-y-1 text-sm">
          <div>Match {tournament.currentMatch} of {tournament.totalMatches}</div>
          <div className="font-bold">vs {currentOpponent}</div>
          <div>Record: {tournament.wins} - {tournament.losses}</div>
        </div>
      </div>
    );
  }

  return null;
}