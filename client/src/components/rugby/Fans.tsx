import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface FansProps {
  position: [number, number, number];
  color: string;
  count: number;
}

export function Fans({ position, color, count }: FansProps) {
  const fansRef = useRef<THREE.InstancedMesh>(null);
  const tempObject = new THREE.Object3D();
  
  // Create random positions for fans
  const fanPositions = Array.from({ length: count }, (_, i) => ({
    x: position[0] + (Math.random() - 0.5) * 20,
    y: position[1] + Math.random() * 3,
    z: position[2] + (Math.random() - 0.5) * 40,
    cheer: Math.random() * Math.PI * 2
  }));

  // Initialize static fan positions once - no animation or updates
  const initialized = useRef(false);
  
  useFrame(() => {
    if (!fansRef.current || initialized.current) return;
    
    // Set static positions for fans - only once
    fanPositions.forEach((fan, i) => {
      tempObject.position.set(fan.x, fan.y, fan.z);
      tempObject.rotation.y = 0; // No rotation
      tempObject.scale.setScalar(1); // Fixed scale
      tempObject.updateMatrix();
      fansRef.current!.setMatrixAt(i, tempObject.matrix);
    });
    
    fansRef.current.instanceMatrix.needsUpdate = true;
    initialized.current = true; // Mark as initialized, prevent further updates
  });

  return (
    <instancedMesh ref={fansRef} args={[undefined, undefined, count]}>
      <cylinderGeometry args={[0.3, 0.5, 1.5, 6]} />
      <meshStandardMaterial color={color} />
    </instancedMesh>
  );
}

export function Stadium() {
  return (
    <group>
      {/* Home side fans */}
      <Fans position={[-55, 2, 0]} color="#0066ff" count={50} />
      <Fans position={[-55, 5, 20]} color="#0066ff" count={30} />
      <Fans position={[-55, 5, -20]} color="#0066ff" count={30} />
      
      {/* Away side fans */}
      <Fans position={[55, 2, 0]} color="#ff0000" count={50} />
      <Fans position={[55, 5, 20]} color="#ff0000" count={30} />
      <Fans position={[55, 5, -20]} color="#ff0000" count={30} />
      
      {/* Side fans */}
      <Fans position={[0, 3, 35]} color="#ffffff" count={40} />
      <Fans position={[0, 3, -35]} color="#ffffff" count={40} />
      
      {/* Stadium structure */}
      <mesh position={[-60, 4, 0]} castShadow>
        <boxGeometry args={[5, 8, 80]} />
        <meshStandardMaterial color="#888888" />
      </mesh>
      
      <mesh position={[60, 4, 0]} castShadow>
        <boxGeometry args={[5, 8, 80]} />
        <meshStandardMaterial color="#888888" />
      </mesh>
      
      <mesh position={[0, 4, 40]} castShadow>
        <boxGeometry args={[120, 8, 5]} />
        <meshStandardMaterial color="#888888" />
      </mesh>
      
      <mesh position={[0, 4, -40]} castShadow>
        <boxGeometry args={[120, 8, 5]} />
        <meshStandardMaterial color="#888888" />
      </mesh>
    </group>
  );
}