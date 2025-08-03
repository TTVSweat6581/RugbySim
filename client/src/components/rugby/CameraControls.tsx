import React from "react";
import { useRugby } from "../../lib/stores/useRugby";

export function CameraControls() {
  const { cameraMode, setCameraMode } = useRugby();

  const cameraOptions = [
    { key: 'follow', label: 'Follow Cam', hotkey: '1' },
    { key: 'first-person', label: 'First Person', hotkey: '2' },
    { key: 'overhead', label: 'Overhead', hotkey: '3' },
    { key: 'sideline', label: 'Sideline', hotkey: '4' }
  ] as const;

  return (
    <div className="absolute top-4 left-4 bg-black/70 text-white p-3 rounded-lg">
      <h3 className="font-bold mb-2 text-sm">Camera Views</h3>
      <div className="space-y-1">
        {cameraOptions.map((option) => (
          <button
            key={option.key}
            onClick={() => setCameraMode(option.key)}
            className={`block w-full text-left text-xs px-2 py-1 rounded transition-colors ${
              cameraMode === option.key 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-700 hover:bg-gray-600'
            }`}
          >
            {option.hotkey}: {option.label}
          </button>
        ))}
      </div>
      <div className="text-xs mt-2 text-gray-300">
        {cameraMode === 'first-person' ? (
          <>Move mouse to look around<br/>Click and drag for other views</>
        ) : (
          'Click and drag to look around'
        )}
      </div>
    </div>
  );
}