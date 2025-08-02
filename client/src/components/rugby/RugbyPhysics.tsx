import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useRugby } from "../../lib/stores/useRugby";
import * as THREE from "three";

// Rugby-specific physics calculations
export class RugbyPhysics {
  static calculateTackleForce(tacklerMass: number, tacklerSpeed: number, angle: number): number {
    // F = ma, considering angle of impact
    const impactForce = tacklerMass * tacklerSpeed * Math.cos(angle);
    return Math.max(0, impactForce);
  }

  static calculateRuckPower(players: number, bindStrength: number): number {
    // More players bound together = more power
    return players * bindStrength * 1.5;
  }

  static calculateScrumPush(frontRowPower: number, secondRowPush: number, backRowDrive: number): number {
    // Scrum power calculation based on pack coordination
    return (frontRowPower * 0.4) + (secondRowPush * 0.35) + (backRowDrive * 0.25);
  }

  static calculateLineoutThrow(distance: number, windForce: number, throwPower: number): THREE.Vector3 {
    // Lineout throw trajectory with wind effect
    const gravity = -9.81;
    const timeOfFlight = Math.sqrt(2 * 2 / Math.abs(gravity)); // 2m height
    
    return new THREE.Vector3(
      distance + (windForce * 0.1),
      2 + (throwPower * 0.05),
      0
    );
  }

  static calculateBallBounce(velocity: THREE.Vector3, surface: string): THREE.Vector3 {
    // Rugby ball bounce is unpredictable due to oval shape
    const randomFactor = (Math.random() - 0.5) * 0.3;
    const dampening = surface === 'grass' ? 0.7 : 0.5;
    
    return new THREE.Vector3(
      velocity.x * dampening + randomFactor,
      Math.abs(velocity.y) * 0.6, // Bounce height
      velocity.z * dampening + randomFactor
    );
  }

  static calculatePlayerFatigue(gameTime: number, intensity: number): number {
    // Fatigue affects all rugby skills
    const baseFatigue = gameTime / 4800; // 80 min game
    const intensityFactor = intensity / 100;
    return Math.min(1, baseFatigue + intensityFactor);
  }
}

export function RugbyPhysicsSystem() {
  const { 
    gameState, 
    ballPosition, 
    setBallPosition, 
    playerPosition,
    gameTimer 
  } = useRugby();
  
  const lastBallPosition = useRef(new THREE.Vector3());
  const playerFatigue = useRef(0);

  useFrame((state, delta) => {
    if (gameState !== 'playing') return;

    // Update ball physics with rugby-specific behavior
    const currentBall = new THREE.Vector3(ballPosition.x, ballPosition.y, ballPosition.z);
    const ballVelocity = currentBall.clone().sub(lastBallPosition.current);

    // Rugby ball aerodynamics - oval shape affects flight
    if (ballVelocity.length() > 0.1) {
      const aerodynamicEffect = ballVelocity.length() * 0.02;
      ballVelocity.y -= aerodynamicEffect; // Nose-dive effect
    }

    // Ground interaction
    if (currentBall.y <= 0.5 && ballVelocity.y < 0) {
      const bounceVelocity = RugbyPhysics.calculateBallBounce(ballVelocity, 'grass');
      setBallPosition(new THREE.Vector3(
        currentBall.x + bounceVelocity.x,
        0.5,
        currentBall.z + bounceVelocity.z
      ));
    }

    // Update player fatigue
    playerFatigue.current = RugbyPhysics.calculatePlayerFatigue(gameTimer, 75);

    lastBallPosition.current.copy(currentBall);
  });

  return null; // This is a pure physics system
}