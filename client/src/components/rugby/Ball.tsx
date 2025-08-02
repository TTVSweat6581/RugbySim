import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useRugby } from "../../lib/stores/useRugby";
import * as THREE from "three";

export function Ball() {
  const meshRef = useRef<THREE.Mesh>(null);
  const { ballPosition, hasBall, ruckActive, ballCarrier } = useRugby();

  useFrame(() => {
    if (!meshRef.current) return;
    // Always update mesh position to match store
    meshRef.current.position.copy(ballPosition);
  });

  return (
    <mesh ref={meshRef} position={[ballPosition.x, ballPosition.y, ballPosition.z]} castShadow>
      {/* Rugby ball shape - oval */}
      <sphereGeometry args={[0.4, 16, 12]} />
      <meshLambertMaterial 
        color={hasBall ? "#ff6600" : "#8B4513"} 
        emissive={hasBall ? "#ff3300" : "#000000"}
        emissiveIntensity={hasBall ? 0.3 : 0}
      />
      
      {/* Rugby ball stripes */}
      <mesh position={[0, 0, 0.01]}>
        <cylinderGeometry args={[0.35, 0.35, 0.05]} rotation={[Math.PI/2, 0, 0]} />
        <meshLambertMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0, 0, -0.01]}>
        <cylinderGeometry args={[0.35, 0.35, 0.05]} rotation={[Math.PI/2, 0, 0]} />
        <meshLambertMaterial color="#ffffff" />
      </mesh>
    </mesh>
  );
}