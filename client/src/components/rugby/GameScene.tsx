import { useEffect } from "react";
import { RugbyField } from "./RugbyField";
import { Player } from "./Player";
import { Ball } from "./Ball";
import { AIPlayer } from "./AIPlayer";
import { Camera } from "./Camera";
import { useRugby } from "../../lib/stores/useRugby";
import { useAudio } from "../../lib/stores/useAudio";

export function GameScene() {
  const { gameState, startGame } = useRugby();
  const { backgroundMusic, isMuted } = useAudio();

  // Start background music when game starts
  useEffect(() => {
    if (gameState === 'playing' && backgroundMusic && !isMuted) {
      backgroundMusic.play().catch(console.log);
    }
  }, [gameState, backgroundMusic, isMuted]);

  // Auto-start the game
  useEffect(() => {
    if (gameState === 'ready') {
      startGame();
    }
  }, [gameState, startGame]);

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.4} />
      <directionalLight
        position={[10, 20, 5]}
        intensity={1}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={50}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
      />

      {/* Game Objects */}
      <RugbyField />
      <Player />
      <Ball />
      
      {/* AI Players */}
      <AIPlayer 
        id="ai1" 
        position={[10, 0, 0]} 
        team="opponent" 
        color="#ff0000"
      />
      <AIPlayer 
        id="ai2" 
        position={[15, 0, -5]} 
        team="opponent" 
        color="#ff0000"
      />
      <AIPlayer 
        id="ai3" 
        position={[8, 0, 5]} 
        team="opponent" 
        color="#ff0000"
      />
      
      {/* Teammate AI */}
      <AIPlayer 
        id="teammate1" 
        position={[-5, 0, -3]} 
        team="player" 
        color="#0000ff"
      />
      <AIPlayer 
        id="teammate2" 
        position={[-8, 0, 3]} 
        team="player" 
        color="#0000ff"
      />

      <Camera />
    </>
  );
}
