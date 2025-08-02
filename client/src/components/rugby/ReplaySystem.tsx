import { useState, useRef } from "react";
import { useRugby } from "../../lib/stores/useRugby";

interface ReplayEvent {
  id: string;
  timestamp: number;
  type: 'try' | 'tackle' | 'kick' | 'pass';
  description: string;
  playerPosition: [number, number, number];
  ballPosition: [number, number, number];
}

export function ReplaySystem() {
  const { gameState } = useRugby();
  const [replays, setReplays] = useState<ReplayEvent[]>([]);
  const [currentReplay, setCurrentReplay] = useState<ReplayEvent | null>(null);
  const [showReplayMenu, setShowReplayMenu] = useState(false);

  // Mock replay events (in real game, these would be recorded during gameplay)
  const mockReplays: ReplayEvent[] = [
    {
      id: '1',
      timestamp: Date.now() - 30000,
      type: 'try',
      description: 'Amazing try scored in the corner!',
      playerPosition: [45, 1, -20],
      ballPosition: [46, 0.5, -20]
    },
    {
      id: '2',
      timestamp: Date.now() - 60000,
      type: 'tackle',
      description: 'Crushing tackle stops the attack',
      playerPosition: [10, 1, 0],
      ballPosition: [10, 0.5, 0]
    },
    {
      id: '3',
      timestamp: Date.now() - 90000,
      type: 'kick',
      description: 'Long-range kick upfield',
      playerPosition: [-20, 1, 5],
      ballPosition: [20, 5, 5]
    }
  ];

  // Only show replay system when there's actual gameplay to replay
  if (gameState === "ready" && !showReplayMenu) return null;

  return (
    <>
      {/* Replay Menu Button */}
      {gameState === "playing" && (
        <button
          onClick={() => setShowReplayMenu(!showReplayMenu)}
          className="fixed bottom-20 right-4 bg-purple-600 hover:bg-purple-700 text-white p-3 rounded-full transition-colors"
        >
          📹
        </button>
      )}

      {/* Replay Menu */}
      {(showReplayMenu || gameState === "ended") && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-black/90 backdrop-blur-md rounded-xl p-6 max-w-2xl w-full mx-4">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-white">📹 Match Highlights</h2>
              <button
                onClick={() => setShowReplayMenu(false)}
                className="text-white hover:text-gray-300 text-2xl"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 mb-6 max-h-60 overflow-y-auto">
              {mockReplays.map(replay => (
                <div
                  key={replay.id}
                  onClick={() => setCurrentReplay(replay)}
                  className="bg-gray-800 hover:bg-gray-700 p-4 rounded-lg cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">
                      {replay.type === 'try' ? '🏉' : 
                       replay.type === 'tackle' ? '💪' :
                       replay.type === 'kick' ? '🦵' : '✋'}
                    </span>
                    <div>
                      <div className="text-white font-medium">{replay.description}</div>
                      <div className="text-gray-400 text-sm">
                        {new Date(replay.timestamp).toLocaleTimeString()}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {currentReplay && (
              <div className="bg-gray-900 rounded-lg p-4 mb-4">
                <h3 className="text-white font-bold mb-2">Now Playing: {currentReplay.description}</h3>
                <div className="bg-green-800 h-32 rounded flex items-center justify-center relative">
                  <div className="text-white text-center">
                    <div className="text-4xl mb-2">🎬</div>
                    <div>Replay Camera View</div>
                    <div className="text-sm text-gray-300 mt-2">
                      Position: ({currentReplay.playerPosition.join(', ')})
                    </div>
                  </div>
                </div>
                <div className="flex gap-2 mt-3">
                  <button className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm">
                    ⏮️ Slow Motion
                  </button>
                  <button className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm">
                    📱 Share
                  </button>
                  <button className="bg-purple-600 hover:bg-purple-700 text-white px-3 py-1 rounded text-sm">
                    💾 Save
                  </button>
                </div>
              </div>
            )}

            <div className="flex justify-center gap-4">
              <button 
                onClick={() => setShowReplayMenu(false)}
                className="px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white font-bold rounded-lg transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}