import { useRugby } from "../../lib/stores/useRugby";

export function WeatherControls() {
  const { gameState, changeWeather, weatherType } = useRugby();

  if (gameState !== "playing") return null;

  return (
    <div className="fixed top-20 right-4 bg-black/80 text-white p-3 rounded-lg backdrop-blur-sm">
      <div className="text-lg font-bold mb-2 text-cyan-400">WEATHER CONTROL</div>
      <button 
        onClick={changeWeather}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded text-sm font-bold transition-colors"
      >
        Change Weather ({weatherType?.toUpperCase()})
      </button>
    </div>
  );
}