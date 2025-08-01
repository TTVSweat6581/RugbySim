import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { useRugby } from "../../lib/stores/useRugby";
import * as THREE from "three";

interface AIPlayerProps {
  id: string;
  position: [number, number, number];
  team: "player" | "opponent";
  color: string;
}

export function AIPlayer({ id, position, team, color }: AIPlayerProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const { playerPosition, ballPosition, hasBall, setBallPosition, setHasBall } = useRugby();
  
  // Pre-calculate random behavior to avoid re-rendering issues
  const behaviorParams = useMemo(() => ({
    speed: 2 + Math.random() * 2,
    aggressiveness: Math.random(),
    wanderRadius: 5 + Math.random() * 10,
    reactionTime: 0.5 + Math.random() * 1,
  }), []);

  const aiPosition = useRef(new THREE.Vector3(...position));
  const targetPosition = useRef(new THREE.Vector3(...position));
  const lastDecisionTime = useRef(0);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    const currentTime = state.clock.elapsedTime;
    
    // Make decisions periodically
    if (currentTime - lastDecisionTime.current > behaviorParams.reactionTime) {
      if (team === "opponent") {
        // Opponent AI: Chase player if they have ball, otherwise defend
        if (hasBall) {
          targetPosition.current.copy(playerPosition);
        } else {
          // Move towards ball or defensive position
          const ballDistance = aiPosition.current.distanceTo(ballPosition);
          if (ballDistance < 15) {
            targetPosition.current.copy(ballPosition);
          } else {
            // Defensive position
            targetPosition.current.set(
              Math.max(-30, playerPosition.x - 10 + Math.random() * 20),
              0,
              playerPosition.z + (Math.random() - 0.5) * 10
            );
          }
        }
      } else {
        // Teammate AI: Support player
        if (hasBall) {
          // Run alongside for support
          targetPosition.current.set(
            playerPosition.x - 5 + Math.random() * 3,
            0,
            playerPosition.z + (Math.random() - 0.5) * 8
          );
        } else {
          // Move towards ball
          targetPosition.current.copy(ballPosition);
        }
      }
      
      lastDecisionTime.current = currentTime;
    }

    // Move towards target
    const direction = targetPosition.current.clone().sub(aiPosition.current);
    direction.y = 0;
    direction.normalize();
    
    aiPosition.current.add(direction.multiplyScalar(behaviorParams.speed * delta));
    
    // Field boundaries
    aiPosition.current.x = Math.max(-48, Math.min(48, aiPosition.current.x));
    aiPosition.current.z = Math.max(-28, Math.min(28, aiPosition.current.z));
    
    meshRef.current.position.copy(aiPosition.current);
    
    // AI can catch the ball if it's close enough and on the same team as the player
    if (!hasBall && team === "player") {
      const distanceToBall = aiPosition.current.distanceTo(ballPosition);
      if (distanceToBall < 2 && ballPosition.y < 2) {
        console.log(`AI ${id} caught the ball!`);
        setHasBall(true);
        setBallPosition(new THREE.Vector3(
          aiPosition.current.x,
          aiPosition.current.y + 1,
          aiPosition.current.z
        ));
      }
    }
  });

  return (
    <mesh ref={meshRef} position={position} castShadow>
      <boxGeometry args={[1.2, 1.8, 0.6]} />
      <meshLambertMaterial color={color} />
    </mesh>
  );
}
