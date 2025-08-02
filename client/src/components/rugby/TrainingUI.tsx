import { useRugby } from "../../lib/stores/useRugby";

export function TrainingUI() {
  const { gameMode, setGameMode } = useRugby();

  if (gameMode !== 'training') return null;

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-orange-800 to-orange-900 flex items-center justify-center z-40">
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-8 max-w-2xl w-full mx-4">
        <h1 className="text-4xl font-bold text-white text-center mb-8">🎯 Training Mode</h1>
        
        <div className="bg-black/20 rounded-lg p-6 mb-6">
          <h3 className="text-xl font-bold text-white mb-4">Training Objectives</h3>
          <div className="space-y-2 text-white">
            <div className="flex items-center gap-3">
              <span className="text-green-400">🎯</span>
              <span>Hit passing targets (Green rings)</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-orange-400">🦵</span>
              <span>Hit kicking targets (Orange rings)</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-blue-400">🏉</span>
              <span>Practice ball control and accuracy</span>
            </div>
          </div>
        </div>

        <div className="bg-black/20 rounded-lg p-6 mb-6">
          <h3 className="text-xl font-bold text-white mb-4">Controls</h3>
          <div className="grid grid-cols-2 gap-4 text-white text-sm">
            <div>
              <strong>Movement:</strong> WASD / Arrow Keys
            </div>
            <div>
              <strong>Pass:</strong> J Key
            </div>
            <div>
              <strong>Kick:</strong> K Key (hold for power)
            </div>
            <div>
              <strong>Sprint:</strong> Shift + Movement
            </div>
          </div>
        </div>

        <div className="flex justify-center gap-4">
          <button 
            onClick={() => {
              console.log('Starting training session...');
              setGameMode('menu');
            }}
            className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg transition-colors"
          >
            Practice Now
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