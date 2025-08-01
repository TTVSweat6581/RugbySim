import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { useKeyboardControls } from "@react-three/drei";
import { useRugby } from "../../lib/stores/useRugby";
import { useAudio } from "../../lib/stores/useAudio";
import * as THREE from "three";

enum Controls {
  forward = 'forward',
  backward = 'backward',
  leftward = 'leftward',
  rightward = 'rightward',
  pass = 'pass',
  kick = 'kick',
  tackle = 'tackle',
  sprint = 'sprint',
  score = 'score',
}

export function Player() {
  const meshRef = useRef<THREE.Mesh>(null);
  const { playerPosition, setPlayerPosition, ballPosition, setBallPosition, hasBall, setHasBall, playerStats, canScore, attemptTry, ruckActive, updateRuck } = useRugby();
  const { playHit, playSuccess } = useAudio();
  const [, getKeys] = useKeyboardControls<Controls>();

  const velocity = useRef(new THREE.Vector3());
  const lastPassTime = useRef(0);
  const lastKickTime = useRef(0);
  const lastScoreTime = useRef(0);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    // Update ruck timer
    updateRuck(delta);
    
    // Can't move during ruck
    if (ruckActive) return;

    const keys = getKeys();
    const speed = keys.sprint ? 8 : 5;
    
    // Movement
    const moveVector = new THREE.Vector3();
    
    if (keys.forward) {
      moveVector.z -= 1;
      console.log("Moving forward");
    }
    if (keys.backward) {
      moveVector.z += 1;
      console.log("Moving backward");
    }
    if (keys.leftward) {
      moveVector.x -= 1;
      console.log("Moving left");
    }
    if (keys.rightward) {
      moveVector.x += 1;
      console.log("Moving right");
    }

    moveVector.normalize();
    velocity.current.lerp(moveVector.multiplyScalar(speed), delta * 10);

    // Update position
    const newPosition = new THREE.Vector3(
      playerPosition.x + velocity.current.x * delta,
      playerPosition.y,
      playerPosition.z + velocity.current.z * delta
    );

    // Field boundaries
    newPosition.x = Math.max(-48, Math.min(48, newPosition.x));
    newPosition.z = Math.max(-28, Math.min(28, newPosition.z));

    setPlayerPosition(newPosition);
    meshRef.current.position.copy(newPosition);

    // Ball follows player if they have it
    if (hasBall) {
      const ballPos = new THREE.Vector3(
        newPosition.x + 1,
        newPosition.y + 1,
        newPosition.z
      );
      setBallPosition(ballPos);
    }

    // Actions
    const currentTime = state.clock.elapsedTime;

    // Pass - now passes in the direction the player is moving
    if (keys.pass && hasBall && currentTime - lastPassTime.current > 0.5) {
      console.log("Passing ball");
      
      // Calculate pass direction based on player movement or forward by default
      let passDirection = new THREE.Vector3();
      
      if (velocity.current.length() > 0.1) {
        // Pass in the direction of movement
        passDirection.copy(velocity.current).normalize();
      } else {
        // Default forward pass
        passDirection.set(1, 0, 0);
      }
      
      // Add slight upward arc for realistic passing
      passDirection.y = 0.3;
      passDirection.normalize();
      
      // Launch ball with more power and arc
      const newBallPos = new THREE.Vector3(
        newPosition.x + passDirection.x * 8,
        newPosition.y + passDirection.y * 4,
        newPosition.z + passDirection.z * 8
      );
      
      setBallPosition(newBallPos);
      setHasBall(false);
      playHit();
      lastPassTime.current = currentTime;
      
      // Update pass statistics
      const { incrementStat } = useRugby.getState();
      incrementStat('passes');
    }

    // Kick
    if (keys.kick && hasBall && currentTime - lastKickTime.current > 1) {
      console.log("Kicking ball");
      const kickDirection = new THREE.Vector3(1, 1, 0).normalize();
      const newBallPos = new THREE.Vector3(
        newPosition.x + kickDirection.x * 15,
        newPosition.y + kickDirection.y * 8,
        newPosition.z + kickDirection.z * 2
      );
      setBallPosition(newBallPos);
      setHasBall(false);
      playHit();
      lastKickTime.current = currentTime;
    }

    // Try scoring
    if (keys.score && currentTime - lastScoreTime.current > 1) {
      const scored = attemptTry();
      if (scored) {
        playSuccess();
      } else if (canScore) {
        console.log("Need the ball to score a try!");
      } else {
        console.log("Must be in the try zone to score!");
      }
      lastScoreTime.current = currentTime;
    }

    // Pick up ball if close enough
    if (!hasBall) {
      const distanceToBall = newPosition.distanceTo(ballPosition);
      if (distanceToBall < 2) {
        console.log("Picking up ball");
        setHasBall(true, "player");
        playHit();
      }
    }
  });

  return (
    <group ref={meshRef} position={[playerPosition.x, playerPosition.y, playerPosition.z]}>
      <mesh castShadow>
        <boxGeometry args={[1.5, 2, 0.8]} />
        <meshLambertMaterial color={hasBall ? "#00ff00" : "#0066ff"} />
      </mesh>
      
      {/* Ball carrier indicator */}
      {hasBall && (
        <mesh position={[0, 2.5, 0]}>
          <sphereGeometry args={[0.2]} />
          <meshLambertMaterial color="#ffff00" emissive="#ffff00" emissiveIntensity={0.3} />
        </mesh>
      )}
      
      {/* Try scoring indicator */}
      {canScore && hasBall && (
        <mesh position={[0, 3, 0]}>
          <sphereGeometry args={[0.3]} />
          <meshLambertMaterial color="#00ff00" emissive="#00ff00" emissiveIntensity={0.5} />
        </mesh>
      )}
    </group>
  );
}
