import { useRef, useEffect, useState } from "react";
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
  const meshRef = useRef<THREE.Group>(null);
  const { 
    playerPosition,
    playerRotation,
    setPlayerPosition, 
    ballPosition, 
    setBallPosition, 
    hasBall, 
    setHasBall, 
    playerStats, 
    canScore, 
    attemptTry, 
    ruckActive, 
    updateRuck,
    joinRuck,
    leaveRuck,
    playerInRuck,
    kickCharging,
    kickPower,
    startKickCharging,
    releaseKick,
    passToTeammate,
    homeTeamColor,
    awaitingConversion,
    attemptConversion,
    skipConversion
  } = useRugby();
  const { playHit, playSuccess } = useAudio();
  const [, getKeys] = useKeyboardControls<Controls>();
  const [kickHeld, setKickHeld] = useState(false);

  const velocity = useRef(new THREE.Vector3());
  const lastPassTime = useRef(0);
  const lastKickTime = useRef(0);
  const lastScoreTime = useRef(0);
  
  // Human-like movement animation
  const movementBob = useRef(0);
  const movementLean = useRef(new THREE.Vector3());
  const isMoving = useRef(false);
  const currentSpeed = useRef(0);
  const isWalking = useRef(false);
  const isRunning = useRef(false);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    // Update ruck timer
    updateRuck(delta);
    
    const keys = getKeys();
    
    // Handle ruck participation
    if (ruckActive && !playerInRuck) {
      if (keys.tackle && playerPosition.distanceTo(new THREE.Vector3(0, 0, 0)) < 5) {
        joinRuck();
      }
    } else if (playerInRuck && !keys.tackle) {
      leaveRuck();
    }

    // Can't move during ruck if in it
    if (playerInRuck) return;
    const speed = keys.sprint ? 8 : 5;
    
    // Movement based on character rotation (where player is looking)
    const moveVector = new THREE.Vector3();
    
    if (keys.forward) {
      // Move forward in the direction the character is facing
      const forwardDirection = new THREE.Vector3(0, 0, -1);
      forwardDirection.applyAxisAngle(new THREE.Vector3(0, 1, 0), playerRotation);
      moveVector.add(forwardDirection);
    }
    if (keys.backward) {
      // Move backward relative to character direction
      const backwardDirection = new THREE.Vector3(0, 0, 1);
      backwardDirection.applyAxisAngle(new THREE.Vector3(0, 1, 0), playerRotation);
      moveVector.add(backwardDirection);
    }
    if (keys.leftward) {
      // Strafe left relative to character direction
      const leftDirection = new THREE.Vector3(-1, 0, 0);
      leftDirection.applyAxisAngle(new THREE.Vector3(0, 1, 0), playerRotation);
      moveVector.add(leftDirection);
    }
    if (keys.rightward) {
      // Strafe right relative to character direction
      const rightDirection = new THREE.Vector3(1, 0, 0);
      rightDirection.applyAxisAngle(new THREE.Vector3(0, 1, 0), playerRotation);
      moveVector.add(rightDirection);
    }

    // Human-like movement with momentum and acceleration
    if (moveVector.length() > 0) {
      moveVector.normalize();
      isMoving.current = true;
      currentSpeed.current = Math.min(currentSpeed.current + delta * 8, speed);
      
      // Determine if walking or running
      isWalking.current = !keys.sprint && currentSpeed.current < 6;
      isRunning.current = keys.sprint || currentSpeed.current >= 6;
      
      // Different animations for walking vs running
      if (isWalking.current) {
        // Walking animation - slower, more controlled
        movementBob.current += delta * currentSpeed.current * 0.5;
        const walkBobAmount = Math.sin(movementBob.current) * 0.05 * (currentSpeed.current / speed);
        
        // Subtle lean when walking
        movementLean.current.lerp(
          moveVector.clone().multiplyScalar(0.03), 
          delta * 4
        );
      } else {
        // Running animation - faster, more dynamic
        movementBob.current += delta * currentSpeed.current * 0.8;
        const runBobAmount = Math.sin(movementBob.current) * 0.1 * (currentSpeed.current / speed);
        
        // More pronounced lean when running
        const leanIntensity = keys.sprint ? 0.15 : 0.08;
        movementLean.current.lerp(
          moveVector.clone().multiplyScalar(leanIntensity), 
          delta * 6
        );
      }
    } else {
      isMoving.current = false;
      isWalking.current = false;
      isRunning.current = false;
      currentSpeed.current = Math.max(currentSpeed.current - delta * 12, 0);
      movementLean.current.lerp(new THREE.Vector3(0, 0, 0), delta * 8);
    }
    
    velocity.current.lerp(moveVector.multiplyScalar(currentSpeed.current), delta * 10);

    // Update position with ground contact and human-like movement bob
    let bobHeight = 0;
    if (isMoving.current) {
      if (isWalking.current) {
        // Subtle walking bob
        bobHeight = Math.sin(movementBob.current) * 0.03 * (currentSpeed.current / speed);
      } else {
        // More pronounced running bob
        bobHeight = Math.sin(movementBob.current) * 0.08 * (currentSpeed.current / speed);
      }
    }
    
    const newPosition = new THREE.Vector3(
      playerPosition.x + velocity.current.x * delta,
      1 + Math.max(0, bobHeight), // Human-like vertical movement
      playerPosition.z + velocity.current.z * delta
    );

    // Field boundaries
    newPosition.x = Math.max(-48, Math.min(48, newPosition.x));
    newPosition.z = Math.max(-28, Math.min(28, newPosition.z));

    setPlayerPosition(newPosition);
    meshRef.current.position.copy(newPosition);
    
    // Apply player rotation and human-like movement lean
    if (meshRef.current) {
      meshRef.current.rotation.y = playerRotation;
      
      // Add movement lean and sway for realistic human movement
      meshRef.current.rotation.x = movementLean.current.z * (isWalking.current ? 0.2 : 0.3);
      meshRef.current.rotation.z = -movementLean.current.x * (isWalking.current ? 0.1 : 0.2);
      
      // Different sway patterns for walking vs running
      if (isMoving.current) {
        if (isWalking.current) {
          // Gentle walking sway
          const walkSway = Math.sin(movementBob.current * 0.5) * 0.02 * (currentSpeed.current / speed);
          meshRef.current.position.x += walkSway;
        } else {
          // More dynamic running sway
          const runSway = Math.sin(movementBob.current * 0.7) * 0.05 * (currentSpeed.current / speed);
          meshRef.current.position.x += runSway;
        }
      }
    }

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

    // Enhanced passing to teammates
    if (keys.pass && hasBall && currentTime - lastPassTime.current > 1000) {
      const passDirection = new THREE.Vector3(1, 0, 0);
      passToTeammate(passDirection);
      lastPassTime.current = currentTime;
      console.log("🏉 SMART PASS TO TEAMMATE!");
    }

    // Enhanced kick system with power and conversion kicks
    if (keys.kick && (hasBall || awaitingConversion)) {
      if (!kickHeld) {
        startKickCharging();
        setKickHeld(true);
        console.log(awaitingConversion ? "🎯 CHARGING CONVERSION KICK..." : "🦵 CHARGING KICK POWER...");
      }
    } else if (kickHeld) {
      setKickHeld(false);
      
      if (awaitingConversion) {
        // Attempt conversion kick - this will reset the game immediately
        const successful = attemptConversion();
        console.log(successful ? "🎯 CONVERSION SUCCESSFUL! +2 points" : "❌ CONVERSION MISSED!");
      } else {
        // Regular kick
        const kickDirection = new THREE.Vector3(1, 0.3, 0).normalize();
        releaseKick(kickDirection);
        console.log("🚀 KICK RELEASED WITH POWER!");
      }
      
      playHit?.();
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
      {/* Realistic player body */}
      <group>
        {/* More realistic torso with rugby jersey details */}
        <mesh castShadow position={[0, 1.2, 0]}>
          <boxGeometry args={[0.9, 1.1, 0.45]} />
          <meshLambertMaterial color={hasBall ? "#00ff00" : homeTeamColor} />
        </mesh>
        
        {/* Jersey number on back */}
        <mesh castShadow position={[0, 1.2, -0.23]}>
          <boxGeometry args={[0.3, 0.4, 0.01]} />
          <meshLambertMaterial color="#ffffff" />
        </mesh>
        
        {/* More realistic head with rugby helmet/headgear */}
        <mesh castShadow position={[0, 2.1, 0]}>
          <sphereGeometry args={[0.28]} />
          <meshLambertMaterial color="#ffdbac" />
        </mesh>
        
        {/* Rugby headgear/scrum cap */}
        <mesh castShadow position={[0, 2.2, 0]}>
          <sphereGeometry args={[0.3]} />
          <meshLambertMaterial color={homeTeamColor} transparent opacity={0.7} />
        </mesh>
        
        {/* More muscular arms */}
        <mesh castShadow position={[-0.65, 1.3, 0]} rotation={[0, 0, 0.2]}>
          <cylinderGeometry args={[0.12, 0.09, 0.9]} />
          <meshLambertMaterial color="#ffdbac" />
        </mesh>
        <mesh castShadow position={[0.65, 1.3, 0]} rotation={[0, 0, -0.2]}>
          <cylinderGeometry args={[0.12, 0.09, 0.9]} />
          <meshLambertMaterial color="#ffdbac" />
        </mesh>
        
        {/* Hands/gloves */}
        <mesh castShadow position={[-0.75, 0.7, 0]}>
          <sphereGeometry args={[0.08]} />
          <meshLambertMaterial color="#000000" />
        </mesh>
        <mesh castShadow position={[0.75, 0.7, 0]}>
          <sphereGeometry args={[0.08]} />
          <meshLambertMaterial color="#000000" />
        </mesh>
        
        {/* More realistic muscular legs */}
        <mesh castShadow position={[-0.25, 0.4, 0]}>
          <cylinderGeometry args={[0.14, 0.11, 0.9]} />
          <meshLambertMaterial color={hasBall ? "#00ff00" : homeTeamColor} />
        </mesh>
        <mesh castShadow position={[0.25, 0.4, 0]}>
          <cylinderGeometry args={[0.14, 0.11, 0.9]} />
          <meshLambertMaterial color={hasBall ? "#00ff00" : homeTeamColor} />
        </mesh>
        
        {/* Rugby socks */}
        <mesh castShadow position={[-0.25, 0.2, 0]}>
          <cylinderGeometry args={[0.11, 0.11, 0.3]} />
          <meshLambertMaterial color="#ffffff" />
        </mesh>
        <mesh castShadow position={[0.25, 0.2, 0]}>
          <cylinderGeometry args={[0.11, 0.11, 0.3]} />
          <meshLambertMaterial color="#ffffff" />
        </mesh>
        
        {/* Professional rugby boots with studs */}
        <mesh castShadow position={[-0.25, 0.08, 0.18]}>
          <boxGeometry args={[0.18, 0.12, 0.35]} />
          <meshLambertMaterial color="#000000" />
        </mesh>
        <mesh castShadow position={[0.25, 0.08, 0.18]}>
          <boxGeometry args={[0.18, 0.12, 0.35]} />
          <meshLambertMaterial color="#000000" />
        </mesh>
        
        {/* Boot studs */}
        <mesh castShadow position={[-0.25, 0.02, 0.15]}>
          <cylinderGeometry args={[0.02, 0.02, 0.04]} />
          <meshLambertMaterial color="#silver" />
        </mesh>
        <mesh castShadow position={[0.25, 0.02, 0.15]}>
          <cylinderGeometry args={[0.02, 0.02, 0.04]} />
          <meshLambertMaterial color="#silver" />
        </mesh>
        
        {/* Shoulder pads for protection */}
        <mesh castShadow position={[-0.5, 1.7, 0]}>
          <boxGeometry args={[0.2, 0.3, 0.4]} />
          <meshLambertMaterial color={homeTeamColor} />
        </mesh>
        <mesh castShadow position={[0.5, 1.7, 0]}>
          <boxGeometry args={[0.2, 0.3, 0.4]} />
          <meshLambertMaterial color={homeTeamColor} />
        </mesh>
      </group>
      
      {/* Ball carrier indicator */}
      {hasBall && (
        <mesh position={[0, 2.5, 0]}>
          <sphereGeometry args={[0.2]} />
          <meshLambertMaterial color="#ffff00" emissive="#ffff00" emissiveIntensity={0.3} />
        </mesh>
      )}
      
      {/* Kick power indicator */}
      {kickCharging && (
        <mesh position={[0, 3.5, 0]} scale={[kickPower / 50, 0.1, 0.2]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshLambertMaterial color="#ff6600" emissive="#ff6600" emissiveIntensity={0.5} />
        </mesh>
      )}
      
      {/* Try scoring indicator */}
      {canScore && hasBall && (
        <mesh position={[0, 3, 0]}>
          <sphereGeometry args={[0.3]} />
          <meshLambertMaterial color="#00ff00" emissive="#00ff00" emissiveIntensity={0.5} />
        </mesh>
      )}
      
      {/* Ruck participation indicator */}
      {playerInRuck && (
        <mesh position={[0, 0.5, 0]}>
          <cylinderGeometry args={[1.2, 1.2, 0.2]} />
          <meshLambertMaterial color="#ff0000" emissive="#ff0000" emissiveIntensity={0.3} />
        </mesh>
      )}
    </group>
  );
}
