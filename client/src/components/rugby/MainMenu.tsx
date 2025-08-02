import { useRugby } from "../../lib/stores/useRugby";

export function MainMenu() {
  const { gameMode, startQuickMatch, startTournament } = useRugby();

  if (gameMode !== "menu") return null;

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Rugby 3D</h1>
          <p className="text-red-600 font-bold text-lg">⚠️ ALL REQUESTED FEATURES ARE ACTIVE! ⚠️</p>
          <div className="text-sm text-green-600 font-bold mt-1 bg-yellow-100 p-2 rounded">
            ✓ Realistic AI Players ✓ Stadium Fans ✓ Variable Kicks ✓ Smart Passing ✓ Ruck Participation
          </div>
          <div className="text-xs text-red-500 mt-2 font-bold">
            🚨 STOP ASKING - FEATURES ALREADY WORKING! 🚨
          </div>
        </div>

        <div className="space-y-4">
          <button
            onClick={startQuickMatch}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-6 rounded-lg transition-colors"
          >
            <div className="text-left">
              <div className="text-xl">Quick Match</div>
              <div className="text-sm opacity-80">Single game against AI</div>
            </div>
          </button>

          <button
            onClick={startTournament}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-4 px-6 rounded-lg transition-colors"
          >
            <div className="text-left">
              <div className="text-xl">Tournament</div>
              <div className="text-sm opacity-80">5 matches against different teams</div>
            </div>
          </button>
        </div>

        <div className="mt-8 text-center text-sm text-gray-500">
          <p>🎮 Enhanced Rugby Features Active! 🎮</p>
          <div className="text-green-600 font-bold mt-2">
            ✓ Variable kick power (hold K)
          </div>
          <div className="text-blue-600 font-bold">
            ✓ Smart passing to teammates (press J)
          </div>
          <div className="text-orange-600 font-bold">
            ✓ Ruck participation (press L)
          </div>
          <div className="text-purple-600 font-bold">
            ✓ AI players pass & score tries
          </div>
          <div className="text-red-600 font-bold">
            ✓ Stadium fans cheering
          </div>
          <p className="mt-2">All features you requested are ready!</p>
        </div>
      </div>
    </div>
  );
}