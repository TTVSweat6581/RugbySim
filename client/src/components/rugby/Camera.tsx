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

  // Mouse controls for looking around
  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      if (isMouseDown.current || cameraMode === 'first-person') {
        const deltaX = event.movementX * 0.002;
        const deltaY = event.movementY * 0.002;
        
        const newRotation = new THREE.Vector2(
          cameraRotation.x - deltaY,
          cameraRotation.y - deltaX
        );
        
        // Clamp vertical rotation
        newRotation.x = Math.max(-Math.PI/2, Math.min(Math.PI/2, newRotation.x));
        
        setCameraRotation(newRotation);
      }
    };

    const handleMouseDown = (event: MouseEvent) => {
      if (event.button === 0) { // Left mouse button
        isMouseDown.current = true;
        gl.domElement.requestPointerLock();
      }
    };

    const handleMouseUp = () => {
      isMouseDown.current = false;
      document.exitPointerLock();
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
    const lerpSpeed = 2;
    
    switch(cameraMode) {
      case 'follow':
        // Third person follow camera with mouse look
        const followOffset = new THREE.Vector3(0, 15, 25);
        followOffset.applyAxisAngle(new THREE.Vector3(0, 1, 0), cameraRotation.y);
        targetPosition.current.copy(playerPosition).add(followOffset);
        
        targetLookAt.current.set(
          playerPosition.x,
          playerPosition.y + 2,
          playerPosition.z
        );
        break;
        
      case 'first-person':
        // First person view
        targetPosition.current.set(
          playerPosition.x,
          playerPosition.y + 1.8, // Eye level
          playerPosition.z
        );
        
        // Look direction based on rotation
        const lookDirection = new THREE.Vector3(0, 0, -1);
        lookDirection.applyAxisAngle(new THREE.Vector3(1, 0, 0), cameraRotation.x);
        lookDirection.applyAxisAngle(new THREE.Vector3(0, 1, 0), cameraRotation.y);
        targetLookAt.current.copy(targetPosition.current).add(lookDirection);
        break;
        
      case 'overhead':
        // Overhead tactical view
        targetPosition.current.set(
          playerPosition.x,
          playerPosition.y + 30,
          playerPosition.z
        );
        targetLookAt.current.copy(playerPosition);
        break;
        
      case 'sideline':
        // Sideline broadcast view
        targetPosition.current.set(
          -60,
          20,
          playerPosition.z
        );
        targetLookAt.current.copy(playerPosition);
        break;
    }
    
    // Smooth camera movement
    camera.position.lerp(targetPosition.current, delta * lerpSpeed);
    
    // Smooth look at
    const currentLookAt = new THREE.Vector3();
    camera.getWorldDirection(currentLookAt);
    currentLookAt.multiplyScalar(-1).add(camera.position);
    currentLookAt.lerp(targetLookAt.current, delta * lerpSpeed);
    camera.lookAt(currentLookAt);
  });

  return null;
}
