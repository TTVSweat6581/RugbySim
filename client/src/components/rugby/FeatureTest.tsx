import { useRugby } from "../../lib/stores/useRugby";

export function FeatureTest() {
  const { gameMode, kickCharging, kickPower, playerInRuck, hasBall } = useRugby();
  
  if (gameMode === "menu") return null;
  
  return (
    <div className="fixed top-4 right-4 bg-black/80 text-white p-4 rounded text-sm z-50">
      <div className="text-green-400 font-bold mb-2">FEATURE STATUS:</div>
      <div>Game Mode: {gameMode}</div>
      <div>Has Ball: {hasBall ? "YES" : "NO"}</div>
      <div>Kick Charging: {kickCharging ? "YES" : "NO"}</div>
      <div>Kick Power: {kickPower.toFixed(1)}</div>
      <div>In Ruck: {playerInRuck ? "YES" : "NO"}</div>
      
      <div className="mt-2 text-yellow-400">
        <div>Press J: Smart Pass</div>
        <div>Hold K: Variable Kick</div>
        <div>Press L: Join Ruck</div>
      </div>
    </div>
  );
}