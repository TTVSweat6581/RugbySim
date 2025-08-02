import React from "react";
import { rugbyTeams, getTeamById, RugbyTeam } from "../../lib/rugbyTeams";
import { useRugby } from "../../lib/stores/useRugby";

interface TeamSelectionProps {
  onTeamSelected: (homeTeam: RugbyTeam, awayTeam: RugbyTeam) => void;
  onBack: () => void;
}

export function TeamSelection({ onTeamSelected, onBack }: TeamSelectionProps) {
  const [selectedHomeTeam, setSelectedHomeTeam] = React.useState<string>('');
  const [selectedAwayTeam, setSelectedAwayTeam] = React.useState<string>('');

  const handleStartMatch = () => {
    if (selectedHomeTeam && selectedAwayTeam && selectedHomeTeam !== selectedAwayTeam) {
      const homeTeam = getTeamById(selectedHomeTeam);
      const awayTeam = getTeamById(selectedAwayTeam);
      
      if (homeTeam && awayTeam) {
        onTeamSelected(homeTeam, awayTeam);
      }
    }
  };

  const canStartMatch = selectedHomeTeam && selectedAwayTeam && selectedHomeTeam !== selectedAwayTeam;

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-800 to-green-600 flex flex-col items-center justify-center p-4">
      {/* Top Continue Button */}
      <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50">
        {canStartMatch ? (
          <button
            onClick={handleStartMatch}
            className="px-8 py-3 bg-green-600 hover:bg-green-700 text-white font-bold text-lg rounded-lg transition-all transform hover:scale-105 shadow-lg animate-bounce"
          >
            🏉 CONTINUE TO GAME 🏉
          </button>
        ) : (
          <div className="px-8 py-3 bg-gray-700 text-gray-400 font-bold text-lg rounded-lg">
            Select both teams to continue
          </div>
        )}
      </div>

      <div className="bg-black/80 text-white p-8 rounded-lg max-w-4xl w-full mt-16">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2">🏉 Team Selection</h1>
          <p className="text-xl text-gray-300">Choose your teams for the match</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          {/* Home Team Selection */}
          <div>
            <h2 className="text-2xl font-bold mb-4 text-center">
              🏠 Home Team (You Play As)
            </h2>
            <div className="grid grid-cols-1 gap-2 max-h-96 overflow-y-auto">
              {rugbyTeams.map((team) => (
                <button
                  key={`home-${team.id}`}
                  onClick={() => setSelectedHomeTeam(team.id)}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    selectedHomeTeam === team.id
                      ? 'border-yellow-400 bg-yellow-900/50'
                      : 'border-gray-600 bg-gray-800/50 hover:border-gray-400'
                  }`}
                  style={{
                    backgroundColor: selectedHomeTeam === team.id 
                      ? `${team.primaryColor}40` 
                      : undefined
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{team.flag}</span>
                      <div className="text-left">
                        <div className="font-bold">{team.name}</div>
                        <div className="text-sm text-gray-300">{team.country}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-gray-400">Rank #{team.ranking}</div>
                      <div className="text-xs text-gray-300">
                        {team.strengths.join(', ')}
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Away Team Selection */}
          <div>
            <h2 className="text-2xl font-bold mb-4 text-center">
              ✈️ Away Team (Opponent)
            </h2>
            <div className="grid grid-cols-1 gap-2 max-h-96 overflow-y-auto">
              {rugbyTeams.map((team) => (
                <button
                  key={`away-${team.id}`}
                  onClick={() => setSelectedAwayTeam(team.id)}
                  disabled={selectedHomeTeam === team.id}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    selectedHomeTeam === team.id
                      ? 'border-gray-700 bg-gray-900/50 opacity-50 cursor-not-allowed'
                      : selectedAwayTeam === team.id
                      ? 'border-red-400 bg-red-900/50'
                      : 'border-gray-600 bg-gray-800/50 hover:border-gray-400'
                  }`}
                  style={{
                    backgroundColor: selectedAwayTeam === team.id && selectedHomeTeam !== team.id
                      ? `${team.primaryColor}40` 
                      : undefined
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{team.flag}</span>
                      <div className="text-left">
                        <div className="font-bold">{team.name}</div>
                        <div className="text-sm text-gray-300">{team.country}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-gray-400">Rank #{team.ranking}</div>
                      <div className="text-xs text-gray-300">
                        {team.strengths.join(', ')}
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Match Preview */}
        {selectedHomeTeam && selectedAwayTeam && canStartMatch && (
          <div className="bg-gradient-to-r from-green-900/50 to-blue-900/50 p-6 rounded-lg mb-6 border-2 border-green-500/30">
            <h3 className="text-2xl font-bold text-center mb-4 text-green-400">🏉 MATCH PREVIEW 🏉</h3>
            <div className="flex items-center justify-center gap-8">
              <div className="text-center">
                <div className="text-4xl mb-2">{getTeamById(selectedHomeTeam)?.flag}</div>
                <div className="font-bold text-lg">{getTeamById(selectedHomeTeam)?.name}</div>
                <div className="text-sm text-blue-300 font-bold">HOME TEAM</div>
                <div className="text-xs text-gray-400 mt-1">
                  Rank #{getTeamById(selectedHomeTeam)?.ranking}
                </div>
              </div>
              <div className="text-5xl font-bold text-yellow-400 animate-pulse">VS</div>
              <div className="text-center">
                <div className="text-4xl mb-2">{getTeamById(selectedAwayTeam)?.flag}</div>
                <div className="font-bold text-lg">{getTeamById(selectedAwayTeam)?.name}</div>
                <div className="text-sm text-red-300 font-bold">AWAY TEAM</div>
                <div className="text-xs text-gray-400 mt-1">
                  Rank #{getTeamById(selectedAwayTeam)?.ranking}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex justify-between items-center">
          <button
            onClick={onBack}
            className="px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white font-bold rounded-lg transition-colors"
          >
            ← Back to Menu
          </button>
          
          {canStartMatch ? (
            <div className="text-center">
              <div className="text-green-400 font-bold mb-2">
                Ready to Play!
              </div>
              <button
                onClick={handleStartMatch}
                className="px-12 py-4 bg-green-600 hover:bg-green-700 text-white font-bold text-xl rounded-lg transition-all transform hover:scale-105 shadow-lg animate-pulse"
              >
                🏉 START MATCH 🏉
              </button>
            </div>
          ) : (
            <div className="text-center">
              <div className="text-gray-400 font-bold mb-2">
                Select Both Teams
              </div>
              <button
                disabled
                className="px-12 py-4 bg-gray-500 text-gray-300 font-bold text-xl rounded-lg cursor-not-allowed"
              >
                Choose Teams First
              </button>
            </div>
          )}
        </div>

        {!canStartMatch && selectedHomeTeam && selectedAwayTeam && (
          <p className="text-red-400 text-center mt-2">
            Please select different teams for home and away
          </p>
        )}
      </div>
    </div>
  );
}