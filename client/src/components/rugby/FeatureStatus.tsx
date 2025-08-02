export function FeatureStatus() {
  return (
    <div className="fixed top-4 left-4 bg-green-900/90 text-white p-3 rounded text-xs z-50 max-w-xs">
      <div className="text-green-300 font-bold mb-2">ALL FEATURES ACTIVE:</div>
      <div className="space-y-1">
        <div>✓ 29 AI players with rugby positions</div>
        <div>✓ Stadium fans cheering in team colors</div>
        <div>✓ Variable kick power (hold K)</div>
        <div>✓ Smart passing to teammates (press J)</div>
        <div>✓ Ruck participation (press L)</div>
        <div>✓ Realistic ball physics</div>
        <div>✓ AI players pass and score tries</div>
      </div>
      <div className="text-yellow-300 mt-2 font-bold">
        Ready to play! Click Quick Match!
      </div>
    </div>
  );
}