import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { useRugby } from "../../lib/stores/useRugby";
import { getSkillsForPosition } from "../../lib/rugbyPositions";
import * as THREE from "three";

interface AIPlayerProps {
  id: string;
  position: [number, number, number];
  team: "player" | "opponent";
  color: string;
  rugbyNumber?: number;
}

export function AIPlayer({ id, position, team, color, rugbyNumber }: AIPlayerProps) {
  const meshRef = useRef<THREE.Group>(null);
  const { 
    playerPosition, 
    ballPosition, 
    hasBall, 
    setBallPosition, 
    setHasBall, 
    setRuckActive, 
    ruckActive, 
    ruckPosition, 
    ballCarrier,
    homeTeamColor,
    awayTeamColor
  } = useRugby();
  
  // Use team colors from selection
  const actualColor = team === "player" ? homeTeamColor : awayTeamColor;
  
  // Get rugby-specific skills if position number is provided
  const rugbySkills = useMemo(() => {
    if (rugbyNumber) {
      return getSkillsForPosition(rugbyNumber);
    }
    return { speed: 5, strength: 5, passing: 5, kicking: 5, lineout: 5, scrum: 5 };
  }, [rugbyNumber]);
  
  // Pre-calculate behavior based on rugby position
  const behaviorParams = useMemo(() => ({
    speed: (rugbySkills.speed / 10) * 3 + 1, // Scale to reasonable game speed
    aggressiveness: rugbySkills.strength / 10,
    passingSkill: rugbySkills.passing / 10,
    reactionTime: 0.3 + (1 - rugbySkills.speed / 10) * 0.7,
    positionRole: rugbyNumber && rugbyNumber <= 8 ? "forward" : "back",
  }), [rugbySkills, rugbyNumber]);

  const aiPosition = useRef(new THREE.Vector3(...position));
  const targetPosition = useRef(new THREE.Vector3(...position));
  const lastDecisionTime = useRef(0);

  useFrame((state, delta) => {
    // Aggressive performance optimization: limit AI updates to every 5th frame
    if (Math.floor(state.clock.elapsedTime * 10) % 5 !== parseInt(id.slice(-1)) % 5) return;
    if (!meshRef.current) return;

    const currentTime = state.clock.elapsedTime;
    
    // Make decisions periodically based on rugby position and tactics
    if (currentTime - lastDecisionTime.current > behaviorParams.reactionTime) {
      if (team === "opponent") {
        // Opponent AI: Position-specific defensive behavior
        if (hasBall) {
          // Rush defense - target ball carrier (player or AI teammate)
          const ballCarrierPos = ballCarrier === "player" ? playerPosition : ballPosition;
          if (behaviorParams.positionRole === "forward") {
            targetPosition.current.copy(ballCarrierPos).add(new THREE.Vector3(-2, 0, 0));
          } else {
            // Backs maintain defensive line
            targetPosition.current.set(
              ballCarrierPos.x + 8,
              0,
              rugbyNumber === 11 || rugbyNumber === 14 ? 
                (rugbyNumber === 11 ? -15 : 15) : // Wings stay wide
                ballCarrierPos.z // Centers follow play
            );
          }
        } else {
          // Contest ball or maintain structure
          const ballDistance = aiPosition.current.distanceTo(ballPosition);
          if (ballDistance < 10 && behaviorParams.positionRole === "forward") {
            targetPosition.current.copy(ballPosition);
          } else {
            // Maintain defensive shape
            targetPosition.current.set(
              ballPosition.x + 5,
              0,
              rugbyNumber ? getDefensivePosition(rugbyNumber, ballPosition) : 0
            );
          }
        }
      } else {
        // Teammate AI: Position-specific support play
        if (hasBall) {
          // Support running - create options
          if (behaviorParams.positionRole === "forward") {
            // Forwards create close support
            targetPosition.current.set(
              playerPosition.x + 3 + Math.random() * 2,
              0,
              playerPosition.z + (Math.random() - 0.5) * 4
            );
          } else {
            // Backs create wide options
            const supportDistance = rugbyNumber === 11 || rugbyNumber === 14 ? 12 : 6;
            targetPosition.current.set(
              playerPosition.x + 2,
              0,
              playerPosition.z + (rugbyNumber === 11 ? -supportDistance : 
                                  rugbyNumber === 14 ? supportDistance : 
                                  (Math.random() - 0.5) * 8)
            );
          }
        } else {
          // Move to contest ball or support
          const ballDistance = aiPosition.current.distanceTo(ballPosition);
          if (ballDistance < 15) {
            targetPosition.current.copy(ballPosition);
          } else {
            // Maintain attacking shape
            targetPosition.current.set(
              ballPosition.x - 5,
              0,
              rugbyNumber ? getAttackingPosition(rugbyNumber, ballPosition) : 0
            );
          }
        }
      }
      
      lastDecisionTime.current = currentTime;
    }
    
    // AI tries to score when in opponent's try zone
    if (ballCarrier === id && team === "opponent") {
      if (aiPosition.current.x < -45 && Math.random() < 0.01) {
        // Opponent scores!
        const { scorePoints } = useRugby.getState();
        scorePoints("away", 5);
        console.log(`🏉 ${id} SCORES A TRY FOR AWAY TEAM! +5 points`);
        setHasBall(false);
        setBallPosition(new THREE.Vector3(0, 0.5, 0)); // Reset to center
      }
    }
    
    // AI tries to score when in own try zone  
    if (ballCarrier === id && team === "player") {
      if (aiPosition.current.x > 45 && Math.random() < 0.01) {
        // Teammate scores!
        const { scorePoints } = useRugby.getState();
        scorePoints("home", 5);
        console.log(`🏉 ${id} SCORES A TRY FOR HOME TEAM! +5 points`);
        setHasBall(false);
        setBallPosition(new THREE.Vector3(0, 0.5, 0)); // Reset to center
      }
    }

    // Helper functions for rugby positioning
    function getDefensivePosition(number: number, ballPos: THREE.Vector3): number {
      switch(number) {
        case 11: return -12; // Left wing
        case 14: return 12;  // Right wing
        case 12: case 13: return ballPos.z * 0.8; // Centers
        case 15: return ballPos.z * 0.3; // Fullback
        case 9: return ballPos.z * 0.2; // Scrum-half
        case 10: return ballPos.z * 0.5; // Fly-half
        default: return ballPos.z * 0.6; // Forwards
      }
    }

    function getAttackingPosition(number: number, ballPos: THREE.Vector3): number {
      switch(number) {
        case 11: return -10; // Left wing
        case 14: return 10;  // Right wing
        case 12: return -3;  // Inside center
        case 13: return 3;   // Outside center
        case 15: return 0;   // Fullback
        case 9: return ballPos.z * 0.1; // Scrum-half
        case 10: return ballPos.z * 0.3; // Fly-half
        default: return (Math.random() - 0.5) * 6; // Forwards
      }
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
    
    // AI can catch the ball if it's close enough (both teams)
    if (!hasBall && !ruckActive) {
      const distanceToBall = aiPosition.current.distanceTo(ballPosition);
      if (distanceToBall < 2 && ballPosition.y < 2) {
        console.log(`AI ${id} (${team}) caught the ball!`);
        setHasBall(true, id);
        setBallPosition(new THREE.Vector3(
          aiPosition.current.x,
          aiPosition.current.y + 1,
          aiPosition.current.z
        ));
      }
    }
    
    // Opponent AI can tackle the ball carrier
    if (team === "opponent" && hasBall) {
      const ballCarrierPos = ballCarrier === "player" ? playerPosition : ballPosition;
      const distanceToBallCarrier = aiPosition.current.distanceTo(ballCarrierPos);
      
      if (distanceToBallCarrier < 2 && Math.random() < 0.02) { // 2% chance per frame when close
        console.log(`${id} tackles the ${ballCarrier}!`);
        setRuckActive(true, ballCarrierPos.clone());
      }
    }
    
    // Move towards ruck if active
    if (ruckActive) {
      const distanceToRuck = aiPosition.current.distanceTo(ruckPosition);
      if (distanceToRuck > 3) {
        targetPosition.current.copy(ruckPosition);
      }
    }
  });

  return (
    <group>
      <group ref={meshRef} position={position}>
        {/* Realistic AI player body */}
        {/* Torso */}
        <mesh castShadow position={[0, 1.1, 0]}>
          <boxGeometry args={[0.7, 0.9, 0.35]} />
          <meshLambertMaterial color={ballCarrier === id ? "#ffff00" : actualColor} />
        </mesh>
        
        {/* Head */}
        <mesh castShadow position={[0, 1.9, 0]}>
          <sphereGeometry args={[0.22]} />
          <meshLambertMaterial color="#ffdbac" />
        </mesh>
        
        {/* Arms */}
        <mesh castShadow position={[-0.5, 1.1, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.7]} />
          <meshLambertMaterial color="#ffdbac" />
        </mesh>
        <mesh castShadow position={[0.5, 1.1, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.7]} />
          <meshLambertMaterial color="#ffdbac" />
        </mesh>
        
        {/* Legs */}
        <mesh castShadow position={[-0.18, 0.35, 0]}>
          <cylinderGeometry args={[0.09, 0.09, 0.7]} />
          <meshLambertMaterial color={ballCarrier === id ? "#ffff00" : color} />
        </mesh>
        <mesh castShadow position={[0.18, 0.35, 0]}>
          <cylinderGeometry args={[0.09, 0.09, 0.7]} />
          <meshLambertMaterial color={ballCarrier === id ? "#ffff00" : color} />
        </mesh>
        
        {/* Rugby boots */}
        <mesh castShadow position={[-0.18, 0.08, 0.12]}>
          <boxGeometry args={[0.12, 0.08, 0.25]} />
          <meshLambertMaterial color="#000000" />
        </mesh>
        <mesh castShadow position={[0.18, 0.08, 0.12]}>
          <boxGeometry args={[0.12, 0.08, 0.25]} />
          <meshLambertMaterial color="#000000" />
        </mesh>
        
        {/* Rugby number on back */}
        {rugbyNumber && (
          <mesh position={[0, 1.1, -0.2]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[0.3, 0.3]} />
            <meshLambertMaterial color="#ffffff" />
          </mesh>
        )}
      </group>
      
      {/* Ball carrier indicator for AI */}
      {ballCarrier === id && (
        <mesh position={[position[0], position[1] + 2.5, position[2]]}>
          <sphereGeometry args={[0.2]} />
          <meshLambertMaterial color="#ffff00" emissive="#ffff00" emissiveIntensity={0.3} />
        </mesh>
      )}
    </group>
  );
}
