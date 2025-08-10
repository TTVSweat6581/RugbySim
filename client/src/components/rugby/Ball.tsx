import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useRugby } from "../../lib/stores/useRugby";
import * as THREE from "three";

export function Ball() {
  const meshRef = useRef<THREE.Group>(null);
  const { ballPosition, hasBall, ruckActive, ballCarrier, setBallPosition, setBallVelocity } = useRugby();

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    // Validate ball position
    if (isNaN(ballPosition.x) || isNaN(ballPosition.y) || isNaN(ballPosition.z)) {
      console.warn('Invalid ball position detected, correcting...');
      setBallPosition(new THREE.Vector3(0, 0.5, 0));
      setBallVelocity(new THREE.Vector3(0, 0, 0));
      return;
    }

    // Always update mesh position to match store
    meshRef.current.position.copy(ballPosition);

    // Check if ball is in air or moving
    const ballInAir = ballPosition.y > 0.6;
    const { ballVelocity } = useRugby.getState();
    
    // Apply gravity and air resistance only when needed
    if (ballInAir && ballVelocity) {
      const newVelocity = ballVelocity.clone();
      newVelocity.y -= 9.81 * delta;
      newVelocity.multiplyScalar(0.99); // Air resistance
      setBallVelocity(newVelocity);
    } else if (ballVelocity && ballVelocity.length() < 0.01) {
      setBallVelocity(new THREE.Vector3(0, 0, 0)); // Stop micro-movements
      return;
    }
  });

  return (
    <group ref={meshRef as any} position={[ballPosition.x, ballPosition.y, ballPosition.z]}>
      {/* Main rugby ball - authentic oval shape (smaller) */}
      <mesh castShadow scale={[0.5, 0.5, 0.9]} rotation={[0, 0, Math.PI/2]}>
        <sphereGeometry args={[0.4, 20, 16]} />
        <meshLambertMaterial 
          color={hasBall ? "#d4941e" : "#8b4513"} 
          emissive={hasBall ? "#ff6600" : "#000000"}
          emissiveIntensity={hasBall ? 0.2 : 0}
        />
      </mesh>

      {/* White stitching lines - longitudinal (scaled down) */}
      <mesh position={[0, 0.25, 0]} scale={[0.015, 0.015, 0.7]} rotation={[0, 0, Math.PI/2]}>
        <cylinderGeometry args={[0.4, 0.4, 0.6]} />
        <meshLambertMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0, -0.25, 0]} scale={[0.015, 0.015, 0.7]} rotation={[0, 0, Math.PI/2]}>
        <cylinderGeometry args={[0.4, 0.4, 0.6]} />
        <meshLambertMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0, 0.15, 0]} scale={[0.015, 0.015, 0.7]} rotation={[0, 0, Math.PI/2]}>
        <cylinderGeometry args={[0.4, 0.4, 0.6]} />
        <meshLambertMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0, -0.15, 0]} scale={[0.015, 0.015, 0.7]} rotation={[0, 0, Math.PI/2]}>
        <cylinderGeometry args={[0.4, 0.4, 0.6]} />
        <meshLambertMaterial color="#ffffff" />
      </mesh>

      {/* Cross stitching at ends (scaled down) */}
      <mesh position={[0, 0, 0.4]} scale={[0.4, 0.015, 0.015]}>
        <cylinderGeometry args={[0.15, 0.15, 0.6]} />
        <meshLambertMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0, 0, -0.4]} scale={[0.4, 0.015, 0.015]}>
        <cylinderGeometry args={[0.15, 0.15, 0.6]} />
        <meshLambertMaterial color="#ffffff" />
      </mesh>

      {/* Center seam (scaled down) */}
      <mesh position={[0, 0, 0]} scale={[0.015, 0.015, 0.8]} rotation={[0, 0, Math.PI/2]}>
        <cylinderGeometry args={[0.4, 0.4, 0.6]} />
        <meshLambertMaterial color="#ffffff" />
      </mesh>
    </group>
  );
}