import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useRugby } from "../../lib/stores/useRugby";
import * as THREE from "three";

export function Ball() {
  const meshRef = useRef<THREE.Mesh>(null);
  const { ballPosition, hasBall, ruckActive } = useRugby();

  useFrame(() => {
    if (!meshRef.current || hasBall || ruckActive) return;
    // Update mesh position to match store
    meshRef.current.position.copy(ballPosition);
  });

  if (hasBall || ruckActive) return null;

  return (
    <mesh ref={meshRef} position={[ballPosition.x, ballPosition.y, ballPosition.z]} castShadow>
      <sphereGeometry args={[0.3, 16, 12]} />
      <meshLambertMaterial color="#8B4513" />
    </mesh>
  );
}