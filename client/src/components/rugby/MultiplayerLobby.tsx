import { useState } from "react";
import { useRugby } from "../../lib/stores/useRugby";

interface Player {
  id: string;
  name: string;
  ready: boolean;
  team: 'home' | 'away';
}

export function MultiplayerLobby() {
  const { gameMode, setGameMode } = useRugby();
  const [players, setPlayers] = useState<Player[]>([
    { id: '1', name: 'You', ready: true, team: 'home' },
    { id: '2', name: 'Player 2', ready: false, team: 'away' },
  ]);
  const [roomCode] = useState(() => Math.random().toString(36).substring(2, 8).toUpperCase());

  if (gameMode !== 'multiplayer') return null;

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-green-800 to-green-900 flex items-center justify-center z-50">
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-8 max-w-2xl w-full mx-4">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">🏉 Multiplayer Lobby</h1>
          <div className="bg-black/30 rounded-lg p-4 mb-4">
            <p className="text-white text-lg">Room Code: <span className="font-mono font-bold text-yellow-400">{roomCode}</span></p>
            <p className="text-gray-300 text-sm">Share this code with friends to join</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 mb-8">
          {/* Home Team */}
          <div className="bg-blue-600/20 rounded-lg p-4">
            <h3 className="text-xl font-bold text-blue-300 mb-4 text-center">🏠 Home Team</h3>
            {players.filter(p => p.team === 'home').map(player => (
              <div key={player.id} className="flex items-center justify-between bg-black/20 rounded p-3 mb-2">
                <span className="text-white font-medium">{player.name}</span>
                <span className={`px-2 py-1 rounded text-xs ${player.ready ? 'bg-green-500 text-white' : 'bg-yellow-500 text-black'}`}>
                  {player.ready ? 'Ready' : 'Not Ready'}
                </span>
              </div>
            ))}
          </div>

          {/* Away Team */}
          <div className="bg-red-600/20 rounded-lg p-4">
            <h3 className="text-xl font-bold text-red-300 mb-4 text-center">✈️ Away Team</h3>
            {players.filter(p => p.team === 'away').map(player => (
              <div key={player.id} className="flex items-center justify-between bg-black/20 rounded p-3 mb-2">
                <span className="text-white font-medium">{player.name}</span>
                <span className={`px-2 py-1 rounded text-xs ${player.ready ? 'bg-green-500 text-white' : 'bg-yellow-500 text-black'}`}>
                  {player.ready ? 'Ready' : 'Not Ready'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-center gap-4">
          <button 
            className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg transition-colors"
            disabled={players.some(p => !p.ready)}
          >
            Start Match
          </button>
          <button 
            onClick={() => setGameMode('menu')}
            className="px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white font-bold rounded-lg transition-colors"
          >
            Back to Menu
          </button>
        </div>
      </div>
    </div>
  );
}