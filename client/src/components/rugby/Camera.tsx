import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useRugby } from "../../lib/stores/useRugby";
import * as THREE from "three";

export function Camera() {
  const { camera } = useThree();
  const { playerPosition } = useRugby();
  const targetPosition = useRef(new THREE.Vector3());
  const cameraOffset = new THREE.Vector3(0, 15, 25);

  useFrame((state, delta) => {
    // Calculate target camera position
    targetPosition.current.copy(playerPosition).add(cameraOffset);
    
    // Smooth camera movement
    camera.position.lerp(targetPosition.current, delta * 2);
    
    // Look at player position with slight offset
    const lookAtTarget = new THREE.Vector3(
      playerPosition.x,
      playerPosition.y + 2,
      playerPosition.z
    );
    
    camera.lookAt(lookAtTarget);
  });

  return null;
}
