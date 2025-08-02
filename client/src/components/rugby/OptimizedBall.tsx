import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { useRugby } from "../../lib/stores/useRugby";
import * as THREE from "three";

export function OptimizedBall() {
  const meshRef = useRef<THREE.Mesh>(null);
  const lastPosition = useRef(new THREE.Vector3());
  const { 
    ballPosition, 
    ballVelocity, 
    setBallPosition, 
    setBallVelocity, 
    gameState,
    hasBall 
  } = useRugby();

  // Optimized physics with better collision detection
  useFrame((state, delta) => {
    if (gameState !== "playing" || !meshRef.current) return;

    const clampedDelta = Math.min(delta, 0.016); // Cap delta to prevent large jumps
    
    if (!hasBall && ballVelocity) {
      const newPosition = ballPosition.clone();
      const newVelocity = ballVelocity.clone();

      // Enhanced physics with air resistance
      newVelocity.y -= 20 * clampedDelta; // Gravity
      newVelocity.multiplyScalar(1 - 0.02 * clampedDelta); // Air resistance

      // Improved collision detection
      newPosition.add(newVelocity.clone().multiplyScalar(clampedDelta));

      // Ground collision with better bounce physics
      if (newPosition.y <= 0.3) {
        newPosition.y = 0.3;
        newVelocity.y = Math.abs(newVelocity.y) * 0.4; // Realistic bounce
        newVelocity.x *= 0.8; // Rolling friction
        newVelocity.z *= 0.8;
      }

      // Wall collisions with proper reflection
      if (Math.abs(newPosition.x) > 50) {
        newPosition.x = Math.sign(newPosition.x) * 50;
        newVelocity.x *= -0.6;
      }
      if (Math.abs(newPosition.z) > 35) {
        newPosition.z = Math.sign(newPosition.z) * 35;
        newVelocity.z *= -0.6;
      }

      // Stop ball if velocity is very low
      if (newVelocity.length() < 0.5 && newPosition.y <= 0.35) {
        newVelocity.set(0, 0, 0);
        newPosition.y = 0.3;
      }

      setBallPosition(newPosition);
      setBallVelocity(newVelocity);
    }

    // Smooth visual interpolation
    const targetPosition = ballPosition.clone();
    if (lastPosition.current.distanceTo(targetPosition) > 0.01) {
      meshRef.current.position.lerp(targetPosition, 0.3);
      lastPosition.current.copy(meshRef.current.position);
    }

    // Realistic ball rotation
    if (ballVelocity && ballVelocity.length() > 0.1) {
      const rotationSpeed = ballVelocity.length() * 0.1;
      meshRef.current.rotation.x += rotationSpeed * clampedDelta;
      meshRef.current.rotation.z += rotationSpeed * 0.5 * clampedDelta;
    }
  });

  return (
    <mesh ref={meshRef} position={ballPosition.toArray()} castShadow receiveShadow>
      {/* Optimized rugby ball geometry */}
      <sphereGeometry args={[0.15, 12, 8]} />
      <meshLambertMaterial color="#8B4513" />
      
      {/* Ball markings for realism */}
      <mesh position={[0, 0, 0.16]}>
        <planeGeometry args={[0.2, 0.05]} />
        <meshLambertMaterial color="#FFFFFF" />
      </mesh>
      <mesh position={[0, 0, -0.16]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[0.2, 0.05]} />
        <meshLambertMaterial color="#FFFFFF" />
      </mesh>
    </mesh>
  );
}