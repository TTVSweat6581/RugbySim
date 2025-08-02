import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { useRugby } from "../../lib/stores/useRugby";
import * as THREE from "three";

export function Referee() {
  const meshRef = useRef<THREE.Group>(null);
  const { playerPosition, ballPosition, gameState } = useRugby();
  
  // Referee follows the action
  const refereePosition = useRef(new THREE.Vector3(0, 0.5, 5));
  
  useFrame(() => {
    if (!meshRef.current || gameState !== "playing") return;
    
    // Referee follows ball and stays at safe distance
    const targetX = ballPosition.x * 0.3;
    const targetZ = ballPosition.z + 8;
    
    refereePosition.current.lerp(new THREE.Vector3(targetX, 0.5, targetZ), 0.02);
    meshRef.current.position.copy(refereePosition.current);
    
    // Face the action
    meshRef.current.lookAt(ballPosition.x, 0.5, ballPosition.z);
  });

  if (gameState !== "playing") return null;

  return (
    <group ref={meshRef}>
      {/* Referee body */}
      <mesh position={[0, 1, 0]} castShadow>
        <boxGeometry args={[0.4, 1.8, 0.3]} />
        <meshLambertMaterial color="#000000" />
      </mesh>
      
      {/* Referee head */}
      <mesh position={[0, 2, 0]} castShadow>
        <sphereGeometry args={[0.25, 8, 6]} />
        <meshLambertMaterial color="#ffdbac" />
      </mesh>
      
      {/* Whistle */}
      <mesh position={[0, 1.8, 0.2]} castShadow>
        <cylinderGeometry args={[0.03, 0.03, 0.1]} />
        <meshLambertMaterial color="#silver" />
      </mesh>
      
      {/* Arms */}
      <mesh position={[-0.3, 1.2, 0]} castShadow>
        <boxGeometry args={[0.15, 0.8, 0.15]} />
        <meshLambertMaterial color="#ffdbac" />
      </mesh>
      <mesh position={[0.3, 1.2, 0]} castShadow>
        <boxGeometry args={[0.15, 0.8, 0.15]} />
        <meshLambertMaterial color="#ffdbac" />
      </mesh>
      
      {/* Legs */}
      <mesh position={[-0.15, 0.2, 0]} castShadow>
        <boxGeometry args={[0.15, 0.8, 0.15]} />
        <meshLambertMaterial color="#000000" />
      </mesh>
      <mesh position={[0.15, 0.2, 0]} castShadow>
        <boxGeometry args={[0.15, 0.8, 0.15]} />
        <meshLambertMaterial color="#000000" />
      </mesh>
    </group>
  );
}