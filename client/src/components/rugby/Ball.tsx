import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { useRugby } from "../../lib/stores/useRugby";
import * as THREE from "three";

export function Ball() {
  const meshRef = useRef<THREE.Mesh>(null);
  const { ballPosition, setBallPosition, hasBall, ruckActive } = useRugby();
  const velocity = useRef(new THREE.Vector3(0, 0, 0));
  const gravity = -15;
  const bounce = 0.6;
  const friction = 0.95;

  useFrame((state, delta) => {
    if (!meshRef.current || hasBall || ruckActive) return;

    // Apply gravity
    velocity.current.y += gravity * delta;

    // Apply friction when on ground
    if (ballPosition.y <= 0.5) {
      velocity.current.x *= friction;
      velocity.current.z *= friction;
    }

    // Update position
    const newPosition = new THREE.Vector3(
      ballPosition.x + velocity.current.x * delta,
      ballPosition.y + velocity.current.y * delta,
      ballPosition.z + velocity.current.z * delta
    );

    // Ground collision
    if (newPosition.y <= 0.5) {
      newPosition.y = 0.5;
      velocity.current.y *= -bounce;
      
      // Stop bouncing if velocity is too low
      if (Math.abs(velocity.current.y) < 1) {
        velocity.current.y = 0;
      }
    }

    // Field boundaries
    if (newPosition.x > 49 || newPosition.x < -49) {
      velocity.current.x *= -bounce;
      newPosition.x = Math.max(-49, Math.min(49, newPosition.x));
    }
    
    if (newPosition.z > 29 || newPosition.z < -29) {
      velocity.current.z *= -bounce;
      newPosition.z = Math.max(-29, Math.min(29, newPosition.z));
    }

    setBallPosition(newPosition);
    meshRef.current.position.copy(newPosition);
  });

  // Initialize ball velocity when position changes (from kicks/passes)
  useEffect(() => {
    if (!hasBall && meshRef.current) {
      const currentPos = meshRef.current.position;
      const direction = ballPosition.clone().sub(currentPos);
      
      // Calculate velocity based on distance and add realistic arc
      const distance = direction.length();
      if (distance > 0.1) {
        direction.normalize();
        
        // Scale velocity based on distance for more realistic physics
        const speed = Math.min(distance * 3, 15); // Cap maximum speed
        velocity.current.copy(direction.multiplyScalar(speed));
        
        // Add extra upward velocity for passes
        if (ballPosition.y > currentPos.y) {
          velocity.current.y += 2;
        }
      }
    }
  }, [ballPosition, hasBall]);

  if (hasBall || ruckActive) return null;

  return (
    <mesh ref={meshRef} position={[ballPosition.x, ballPosition.y, ballPosition.z]} castShadow>
      <sphereGeometry args={[0.3, 16, 12]} />
      <meshLambertMaterial color="#8B4513" />
    </mesh>
  );
}
