import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { useRugby } from "../../lib/stores/useRugby";
import * as THREE from "three";

// Enhanced gameplay mechanics for smoother experience
export function GameplayEnhancements() {
  const { 
    playerPosition, 
    ballPosition, 
    setBallPosition, 
    setBallVelocity,
    setPlayerPosition,
    gameState,
    hasBall,
    setHasBall
  } = useRugby();

  const inputBuffer = useRef<string[]>([]);
  const lastInputTime = useRef(0);
  const smoothedPosition = useRef(new THREE.Vector3());
  const velocitySmoothing = useRef(new THREE.Vector3());

  // Input buffering for more responsive controls
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (gameState !== 'playing') return;
      
      const currentTime = performance.now();
      if (currentTime - lastInputTime.current < 16) return; // 60fps cap
      
      lastInputTime.current = currentTime;
      
      const key = event.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
        // Buffer input for smoother movement
        inputBuffer.current.push(key);
        if (inputBuffer.current.length > 5) {
          inputBuffer.current.shift();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState]);

  // Smooth movement interpolation
  useFrame((state, delta) => {
    if (gameState !== 'playing') return;

    // Process buffered inputs
    const movement = new THREE.Vector3();
    const currentInputs = new Set(inputBuffer.current);
    
    if (currentInputs.has('w') || currentInputs.has('arrowup')) movement.x += 1;
    if (currentInputs.has('s') || currentInputs.has('arrowdown')) movement.x -= 1;
    if (currentInputs.has('a') || currentInputs.has('arrowleft')) movement.z += 1;
    if (currentInputs.has('d') || currentInputs.has('arrowright')) movement.z -= 1;

    if (movement.length() > 0) {
      movement.normalize();
      movement.multiplyScalar(25 * delta); // Consistent speed regardless of framerate
      
      // Smooth acceleration
      velocitySmoothing.current.lerp(movement, 0.1);
      const newPosition = playerPosition.clone().add(velocitySmoothing.current);
      
      // Boundary checking with smooth collision
      newPosition.x = Math.max(-49, Math.min(49, newPosition.x));
      newPosition.z = Math.max(-34, Math.min(34, newPosition.z));
      
      setPlayerPosition(newPosition);
    } else {
      // Smooth deceleration
      velocitySmoothing.current.multiplyScalar(0.9);
    }

    // Clear processed inputs
    inputBuffer.current = [];

    // Ball physics improvements
    if (hasBall) {
      // Ball follows player more smoothly
      const targetBallPos = playerPosition.clone().add(new THREE.Vector3(1, 0.5, 0));
      const currentBallPos = ballPosition.clone();
      currentBallPos.lerp(targetBallPos, 0.15);
      setBallPosition(currentBallPos);
    }
  });

  return null;
}

// Predictive AI for smoother opponent behavior
export function PredictiveAI() {
  const { playerPosition, ballPosition, gameState } = useRugby();
  const aiPredictions = useRef<Map<string, THREE.Vector3>>(new Map());
  const lastUpdateTime = useRef(0);

  useFrame(() => {
    if (gameState !== 'playing') return;
    
    const currentTime = performance.now();
    if (currentTime - lastUpdateTime.current < 100) return; // Update every 100ms
    
    lastUpdateTime.current = currentTime;

    // Predict player movement
    const predictions = aiPredictions.current;
    const lastPlayerPos = predictions.get('player') || playerPosition;
    const playerVelocity = new THREE.Vector3().subVectors(playerPosition, lastPlayerPos);
    
    const predictedPlayerPos = playerPosition.clone().add(
      playerVelocity.multiplyScalar(2)
    );
    
    predictions.set('player', playerPosition.clone());
    predictions.set('predictedPlayer', predictedPlayerPos);

    // Send predictions to AI players
    document.dispatchEvent(new CustomEvent('aiPrediction', {
      detail: {
        predictedPlayerPosition: predictedPlayerPos,
        ballPosition: ballPosition,
        playerVelocity: playerVelocity
      }
    }));
  });

  return null;
}

// Network simulation for multiplayer preparation
export function NetworkOptimization() {
  const gameState = useRef({});
  const lastSyncTime = useRef(0);
  const stateBuffer = useRef<any[]>([]);

  useFrame(() => {
    const currentTime = performance.now();
    
    // Simulate 60fps network sync
    if (currentTime - lastSyncTime.current > 16.67) {
      lastSyncTime.current = currentTime;
      
      // Buffer state changes for smooth interpolation
      stateBuffer.current.push({
        timestamp: currentTime,
        state: { ...gameState.current }
      });
      
      // Keep only last 5 states
      if (stateBuffer.current.length > 5) {
        stateBuffer.current.shift();
      }
    }
  });

  return null;
}