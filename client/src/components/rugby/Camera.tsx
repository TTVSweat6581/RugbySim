import { useRef, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useRugby } from "../../lib/stores/useRugby";
import * as THREE from "three";

export function Camera() {
  const { camera, gl } = useThree();
  const { playerPosition, cameraMode, cameraRotation, setCameraRotation } = useRugby();
  const targetPosition = useRef(new THREE.Vector3());
  const targetLookAt = useRef(new THREE.Vector3());
  const mousePos = useRef({ x: 0, y: 0 });
  const isMouseDown = useRef(false);

  // Mouse controls for looking around - stabilized
  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      // Only allow mouse look in first-person mode to prevent shaking
      if (cameraMode === 'first-person' && document.pointerLockElement) {
        const sensitivity = 0.001;
        const deltaX = event.movementX * sensitivity;
        const deltaY = event.movementY * sensitivity;
        
        const newRotation = new THREE.Vector2(
          Math.max(-Math.PI/3, Math.min(Math.PI/3, cameraRotation.x - deltaY)),
          cameraRotation.y - deltaX
        );
        
        setCameraRotation(newRotation);
      }
    };

    const handleMouseDown = (event: MouseEvent) => {
      // Only enable pointer lock in first-person mode
      if (event.button === 0 && cameraMode === 'first-person') {
        gl.domElement.requestPointerLock();
      }
    };

    const handleMouseUp = () => {
      if (document.pointerLockElement) {
        document.exitPointerLock();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      // Camera mode switching with number keys
      const { setCameraMode } = useRugby.getState();
      switch(event.key) {
        case '1':
          setCameraMode('follow');
          setCameraRotation(new THREE.Vector2(0, 0));
          break;
        case '2':
          setCameraMode('first-person');
          setCameraRotation(new THREE.Vector2(0, 0));
          break;
        case '3':
          setCameraMode('overhead');
          setCameraRotation(new THREE.Vector2(0, 0));
          break;
        case '4':
          setCameraMode('sideline');
          setCameraRotation(new THREE.Vector2(0, 0));
          break;
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [cameraRotation, cameraMode, setCameraRotation, gl]);

  useFrame((state, delta) => {
    // Stable camera with reduced lerp for smoother movement
    const lerpSpeed = Math.min(delta * 3, 0.1);
    
    switch(cameraMode) {
      case 'follow':
        // Stable third person follow camera
        const followOffset = new THREE.Vector3(0, 15, 25);
        targetPosition.current.copy(playerPosition).add(followOffset);
        
        targetLookAt.current.set(
          playerPosition.x,
          playerPosition.y + 2,
          playerPosition.z
        );
        break;
        
      case 'first-person':
        // Stable first person view with mouse look
        targetPosition.current.set(
          playerPosition.x,
          playerPosition.y + 1.8,
          playerPosition.z
        );
        
        // Look direction based on rotation
        const lookDirection = new THREE.Vector3(0, 0, -1);
        lookDirection.applyAxisAngle(new THREE.Vector3(1, 0, 0), cameraRotation.x);
        lookDirection.applyAxisAngle(new THREE.Vector3(0, 1, 0), cameraRotation.y);
        targetLookAt.current.copy(targetPosition.current).add(lookDirection.multiplyScalar(10));
        break;
        
      case 'overhead':
        // Stable overhead tactical view
        targetPosition.current.set(
          playerPosition.x,
          playerPosition.y + 30,
          playerPosition.z + 5
        );
        targetLookAt.current.copy(playerPosition);
        break;
        
      case 'sideline':
        // Stable sideline broadcast view
        targetPosition.current.set(
          -60,
          20,
          playerPosition.z
        );
        targetLookAt.current.copy(playerPosition);
        break;
    }
    
    // Smooth camera movement with stability checks
    camera.position.lerp(targetPosition.current, lerpSpeed);
    
    // Direct lookAt for stability (no lerping on look direction)
    camera.lookAt(targetLookAt.current);
  });

  return null;
}
