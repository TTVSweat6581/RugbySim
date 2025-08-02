import { useState } from "react";
import { useRugby } from "../../lib/stores/useRugby";

interface PlayerCustomization {
  name: string;
  jerseyColor: string;
  shortsColor: string;
  skinTone: string;
  number: number;
  position: string;
}

export function PlayerCustomization() {
  const { gameMode, setGameMode } = useRugby();
  const [customization, setCustomization] = useState<PlayerCustomization>({
    name: "Player 1",
    jerseyColor: "#0066ff",
    shortsColor: "#003399",
    skinTone: "#ffdbac",
    number: 10,
    position: "Fly-half"
  });

  const positions = [
    "Prop", "Hooker", "Lock", "Flanker", "Number 8",
    "Scrum-half", "Fly-half", "Centre", "Wing", "Fullback"
  ];

  const skinTones = ["#ffdbac", "#f1c27d", "#e0ac69", "#c68642", "#8d5524", "#654321"];
  const jerseyColors = ["#0066ff", "#ff0000", "#00aa00", "#ffaa00", "#aa00aa", "#00aaaa"];

  if (gameMode !== 'customize') return null;

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-purple-800 to-purple-900 flex items-center justify-center z-50">
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-8 max-w-3xl w-full mx-4">
        <h1 className="text-4xl font-bold text-white text-center mb-8">👤 Player Customization</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Player Preview */}
          <div className="bg-black/20 rounded-lg p-6">
            <h3 className="text-xl font-bold text-white mb-4 text-center">Preview</h3>
            <div className="flex justify-center mb-4">
              <div className="relative">
                {/* Player model preview */}
                <div 
                  className="w-32 h-48 rounded-t-full"
                  style={{ backgroundColor: customization.skinTone }}
                />
                <div 
                  className="w-40 h-32 -mt-8 mx-auto rounded"
                  style={{ backgroundColor: customization.jerseyColor }}
                />
                <div 
                  className="w-36 h-24 -mt-4 mx-auto rounded"
                  style={{ backgroundColor: customization.shortsColor }}
                />
                <div className="absolute top-20 left-1/2 transform -translate-x-1/2 text-white font-bold text-2xl">
                  {customization.number}
                </div>
              </div>
            </div>
            <div className="text-center text-white">
              <p className="font-bold text-lg">{customization.name}</p>
              <p className="text-gray-300">#{customization.number} - {customization.position}</p>
            </div>
          </div>

          {/* Customization Options */}
          <div className="space-y-6">
            {/* Name */}
            <div>
              <label className="block text-white font-bold mb-2">Player Name</label>
              <input
                type="text"
                value={customization.name}
                onChange={(e) => setCustomization(prev => ({ ...prev, name: e.target.value }))}
                className="w-full px-3 py-2 bg-black/30 text-white rounded border border-gray-600"
              />
            </div>

            {/* Position */}
            <div>
              <label className="block text-white font-bold mb-2">Position</label>
              <select
                value={customization.position}
                onChange={(e) => setCustomization(prev => ({ ...prev, position: e.target.value }))}
                className="w-full px-3 py-2 bg-black/30 text-white rounded border border-gray-600"
              >
                {positions.map(pos => (
                  <option key={pos} value={pos}>{pos}</option>
                ))}
              </select>
            </div>

            {/* Number */}
            <div>
              <label className="block text-white font-bold mb-2">Jersey Number</label>
              <input
                type="number"
                min="1"
                max="23"
                value={customization.number}
                onChange={(e) => setCustomization(prev => ({ ...prev, number: parseInt(e.target.value) }))}
                className="w-full px-3 py-2 bg-black/30 text-white rounded border border-gray-600"
              />
            </div>

            {/* Skin Tone */}
            <div>
              <label className="block text-white font-bold mb-2">Skin Tone</label>
              <div className="flex gap-2">
                {skinTones.map(tone => (
                  <button
                    key={tone}
                    onClick={() => setCustomization(prev => ({ ...prev, skinTone: tone }))}
                    className={`w-8 h-8 rounded-full border-2 ${customization.skinTone === tone ? 'border-white' : 'border-gray-600'}`}
                    style={{ backgroundColor: tone }}
                  />
                ))}
              </div>
            </div>

            {/* Jersey Color */}
            <div>
              <label className="block text-white font-bold mb-2">Jersey Color</label>
              <div className="flex gap-2">
                {jerseyColors.map(color => (
                  <button
                    key={color}
                    onClick={() => setCustomization(prev => ({ ...prev, jerseyColor: color }))}
                    className={`w-8 h-8 rounded border-2 ${customization.jerseyColor === color ? 'border-white' : 'border-gray-600'}`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-center gap-4 mt-8">
          <button 
            className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg transition-colors"
            onClick={() => {
              console.log('Player customization saved:', customization);
              setGameMode('menu');
            }}
          >
            Save & Continue
          </button>
          <button 
            onClick={() => setGameMode('menu')}
            className="px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white font-bold rounded-lg transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}