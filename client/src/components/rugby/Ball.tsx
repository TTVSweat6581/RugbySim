import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useRugby } from "../../lib/stores/useRugby";
import * as THREE from "three";

export function Ball() {
  const meshRef = useRef<THREE.Group>(null);
  const { ballPosition, hasBall, ruckActive, ballCarrier } = useRugby();

  useFrame(() => {
    if (!meshRef.current) return;
    // Always update mesh position to match store
    meshRef.current.position.copy(ballPosition);
  });

  return (
    <group ref={meshRef as any} position={[ballPosition.x, ballPosition.y, ballPosition.z]}>
      {/* Main rugby ball - authentic oval shape */}
      <mesh castShadow scale={[0.8, 0.8, 1.5]} rotation={[0, 0, Math.PI/2]}>
        <sphereGeometry args={[0.5, 20, 16]} />
        <meshLambertMaterial 
          color={hasBall ? "#d4941e" : "#8b4513"} 
          emissive={hasBall ? "#ff6600" : "#000000"}
          emissiveIntensity={hasBall ? 0.2 : 0}
        />
      </mesh>
      
      {/* White stitching lines - longitudinal */}
      <mesh position={[0, 0.35, 0]} scale={[0.02, 0.02, 1.2]} rotation={[0, 0, Math.PI/2]}>
        <cylinderGeometry args={[0.5, 0.5, 0.8]} />
        <meshLambertMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0, -0.35, 0]} scale={[0.02, 0.02, 1.2]} rotation={[0, 0, Math.PI/2]}>
        <cylinderGeometry args={[0.5, 0.5, 0.8]} />
        <meshLambertMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0, 0.2, 0]} scale={[0.02, 0.02, 1.2]} rotation={[0, 0, Math.PI/2]}>
        <cylinderGeometry args={[0.5, 0.5, 0.8]} />
        <meshLambertMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0, -0.2, 0]} scale={[0.02, 0.02, 1.2]} rotation={[0, 0, Math.PI/2]}>
        <cylinderGeometry args={[0.5, 0.5, 0.8]} />
        <meshLambertMaterial color="#ffffff" />
      </mesh>
      
      {/* Cross stitching at ends */}
      <mesh position={[0, 0, 0.6]} scale={[0.6, 0.02, 0.02]}>
        <cylinderGeometry args={[0.2, 0.2, 0.8]} />
        <meshLambertMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0, 0, -0.6]} scale={[0.6, 0.02, 0.02]}>
        <cylinderGeometry args={[0.2, 0.2, 0.8]} />
        <meshLambertMaterial color="#ffffff" />
      </mesh>
      
      {/* Center seam */}
      <mesh position={[0, 0, 0]} scale={[0.02, 0.02, 1.3]} rotation={[0, 0, Math.PI/2]}>
        <cylinderGeometry args={[0.5, 0.5, 0.8]} />
        <meshLambertMaterial color="#ffffff" />
      </mesh>
    </group>
  );
}