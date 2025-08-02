import { useRugby } from "../../lib/stores/useRugby";
import { useAudio } from "../../lib/stores/useAudio";

export function AdvancedUI() {
  const { 
    gameState, 
    gameTimer, 
    homeScore, 
    awayScore, 
    playerStats,
    kickCharging,
    kickPower,
    weatherType,
    weatherIntensity 
  } = useRugby();
  const { isMuted } = useAudio();

  if (gameState !== "playing") return null;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getWeatherIcon = () => {
    switch (weatherType) {
      case 'rainy': return '🌧️';
      case 'windy': return '💨';
      default: return '☀️';
    }
  };

  return (
    <div className="fixed inset-0 pointer-events-none z-10">
      {/* Main HUD */}
      <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-black/80 text-white p-4 rounded-lg backdrop-blur-sm">
        <div className="flex items-center gap-8">
          {/* Score */}
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-400">HOME {homeScore}</div>
            <div className="text-2xl font-bold text-red-400">AWAY {awayScore}</div>
          </div>
          
          {/* Timer */}
          <div className="text-center">
            <div className="text-lg text-yellow-400">TIME</div>
            <div className="text-xl font-mono">{formatTime(gameTimer)}</div>
          </div>
          
          {/* Weather */}
          <div className="text-center">
            <div className="text-lg">{getWeatherIcon()}</div>
            <div className="text-sm">{weatherType?.toUpperCase()}</div>
          </div>
        </div>
      </div>

      {/* Player Stats */}
      <div className="absolute top-4 left-4 bg-black/80 text-white p-3 rounded-lg backdrop-blur-sm">
        <div className="text-lg font-bold mb-2 text-blue-400">YOUR STATS</div>
        <div className="space-y-1 text-sm">
          <div>🏉 Tries: {playerStats.tries}</div>
          <div>🦵 Kicks: {playerStats.kicks}</div>
          <div>✋ Passes: {playerStats.passes}</div>
          <div>💪 Tackles: {playerStats.tackles}</div>
        </div>
      </div>

      {/* Controls Guide */}
      <div className="absolute bottom-4 left-4 bg-black/80 text-white p-3 rounded-lg backdrop-blur-sm">
        <div className="text-lg font-bold mb-2 text-green-400">CONTROLS</div>
        <div className="space-y-1 text-sm">
          <div>🏃 WASD: Move</div>
          <div>✋ J: Smart Pass</div>
          <div>🦵 K: Variable Kick</div>
          <div>💪 L: Join Ruck</div>
          <div>🏆 E: Score Try</div>
          <div>🔇 M: {isMuted ? 'Unmute' : 'Mute'}</div>
        </div>
      </div>

      {/* Kick Power Meter */}
      {kickCharging && (
        <div className="absolute bottom-1/3 left-1/2 transform -translate-x-1/2 bg-black/90 text-white p-4 rounded-lg backdrop-blur-sm">
          <div className="text-center mb-2 text-yellow-400 font-bold">KICK POWER</div>
          <div className="w-48 h-6 bg-gray-700 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-green-500 via-yellow-500 to-red-500 transition-all duration-100"
              style={{ width: `${kickPower}%` }}
            />
          </div>
          <div className="text-center mt-2 text-sm">
            {kickPower < 33 ? '💚 SHORT' : kickPower < 66 ? '💛 MEDIUM' : '❤️ POWERFUL'}
          </div>
        </div>
      )}

      {/* Performance Indicators */}
      <div className="absolute top-4 right-4 bg-black/80 text-white p-3 rounded-lg backdrop-blur-sm">
        <div className="text-lg font-bold mb-2 text-purple-400">MATCH INFO</div>
        <div className="space-y-1 text-sm">
          <div>⚡ Weather Effect: {Math.round(weatherIntensity * 100)}%</div>
          <div>🎯 Ball Accuracy: {weatherType === 'windy' ? 'REDUCED' : 'NORMAL'}</div>
          <div>💧 Ball Grip: {weatherType === 'rainy' ? 'SLIPPERY' : 'NORMAL'}</div>
        </div>
      </div>
    </div>
  );
}