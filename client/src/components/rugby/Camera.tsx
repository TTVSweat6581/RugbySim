import { useRef, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useRugby } from "../../lib/stores/useRugby";
import * as THREE from "three";

export function Camera() {
  const { camera, gl } = useThree();
  const { playerPosition, cameraMode, cameraRotation, setCameraRotation, setPlayerRotation } = useRugby();
  const targetPosition = useRef(new THREE.Vector3());
  const targetLookAt = useRef(new THREE.Vector3());
  const mousePos = useRef({ x: 0, y: 0 });
  const isMouseDown = useRef(false);
  const zoomDistance = useRef(25);

  // Mouse controls for looking around - with left click support
  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      // Mouse look when holding left click or in first-person with pointer lock
      if ((isMouseDown.current || (cameraMode === 'first-person' && document.pointerLockElement))) {
        const sensitivity = cameraMode === 'first-person' ? 0.003 : 0.006;
        const deltaX = event.movementX * sensitivity;
        const deltaY = event.movementY * sensitivity;
        
        const newRotation = new THREE.Vector2(
          Math.max(-Math.PI/2, Math.min(Math.PI/2, cameraRotation.x - deltaY)),
          cameraRotation.y - deltaX
        );
        
        setCameraRotation(newRotation);
        
        // Rotate character to match look direction when holding left mouse
        if (isMouseDown.current && cameraMode !== 'overhead') {
          setPlayerRotation(cameraRotation.y);
        }
      }
    };

    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();
      // Adjust camera zoom distance with scroll wheel
      const zoomDelta = event.deltaY * 0.1;
      zoomDistance.current = Math.max(5, Math.min(50, zoomDistance.current + zoomDelta));
    };

    const handleMouseDown = (event: MouseEvent) => {
      if (event.button === 0) { // Left mouse button
        isMouseDown.current = true;
        if (cameraMode === 'first-person') {
          gl.domElement.requestPointerLock();
        }
        event.preventDefault();
      }
    };

    const handleMouseUp = (event: MouseEvent) => {
      if (event.button === 0) {
        isMouseDown.current = false;
        if (document.pointerLockElement && cameraMode !== 'first-person') {
          document.exitPointerLock();
        }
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
    window.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('wheel', handleWheel);
    };
  }, [cameraRotation, cameraMode, setCameraRotation, gl]);

  useFrame((state, delta) => {
    // Stable camera with reduced lerp for smoother movement
    const lerpSpeed = Math.min(delta * 3, 0.1);
    
    switch(cameraMode) {
      case 'follow':
        // Third person follow camera with mouse look and zoom
        const followOffset = new THREE.Vector3(0, 15, zoomDistance.current);
        // Apply rotation for mouse look
        followOffset.applyAxisAngle(new THREE.Vector3(0, 1, 0), cameraRotation.y);
        followOffset.applyAxisAngle(new THREE.Vector3(1, 0, 0), cameraRotation.x * 0.5);
        targetPosition.current.copy(playerPosition).add(followOffset);
        
        targetLookAt.current.set(
          playerPosition.x,
          playerPosition.y + 2,
          playerPosition.z
        );
        break;
        
      case 'first-person':
        // First person view with full mouse look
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
        // Overhead tactical view with mouse look and zoom
        const overheadHeight = Math.max(15, zoomDistance.current + 5);
        const overheadOffset = new THREE.Vector3(0, overheadHeight, 5);
        overheadOffset.applyAxisAngle(new THREE.Vector3(0, 1, 0), cameraRotation.y * 0.3);
        targetPosition.current.copy(playerPosition).add(overheadOffset);
        targetLookAt.current.copy(playerPosition);
        break;
        
      case 'sideline':
        // Sideline broadcast view with mouse look and zoom
        const sidelineDistance = Math.max(30, zoomDistance.current + 35);
        const sidelineOffset = new THREE.Vector3(-sidelineDistance, 20, 0);
        sidelineOffset.applyAxisAngle(new THREE.Vector3(0, 1, 0), cameraRotation.y * 0.2);
        targetPosition.current.copy(playerPosition).add(sidelineOffset);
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
