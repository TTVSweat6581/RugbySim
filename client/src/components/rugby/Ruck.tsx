import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { useRugby } from "../../lib/stores/useRugby";
import * as THREE from "three";

export function Ruck() {
  const meshRef = useRef<THREE.Group>(null);
  const { ruckActive, ruckPosition, ruckTimer, playersInRuck, endRuck, gameState } = useRugby();

  const ruckCooldown = useRef(0);

  useFrame((state, delta) => {
    if (gameState !== 'playing') return;

    // Reduce cooldown timer
    if (ruckCooldown.current > 0) {
      ruckCooldown.current -= delta;
      return;
    }

    const { ruckActive, ruckPosition, ruckTimer, playersInRuck } = useRugby.getState();

    if (ruckActive) {
      // Animate ruck with slight bobbing motion
      const bobAmount = Math.sin(state.clock.elapsedTime * 2) * 0.1;
      meshRef.current.position.y = bobAmount;

      // Scale effect based on timer
      const scale = 1 + (ruckTimer * 0.1);
      meshRef.current.scale.setScalar(Math.min(scale, 1.3));

      if (ruckTimer >= 3) {
        console.log("Ball out of ruck!");
        endRuck();
        ruckCooldown.current = 2; // 2-second cooldown before new ruck can form
      }
    }
  });

  if (!ruckActive) return null;

  return (
    <group ref={meshRef} position={[ruckPosition.x, 0, ruckPosition.z]}>
      {/* Ruck center - dark mass representing players */}
      <mesh position={[0, 1, 0]}>
        <boxGeometry args={[3, 2, 2]} />
        <meshLambertMaterial color="#654321" />
      </mesh>

      {/* Ruck indicator rings */}
      <mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2, 2.5, 8]} />
        <meshLambertMaterial color="#ffaa00" transparent opacity={0.6} />
      </mesh>

      <mesh position={[0, 0.2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3, 3.5, 8]} />
        <meshLambertMaterial color="#ff6600" transparent opacity={0.4} />
      </mesh>

      {/* Players in ruck - simplified representation */}
      {[...Array(6)].map((_, i) => (
        <mesh
          key={i}
          position={[
            (Math.random() - 0.5) * 4,
            0.5 + Math.random() * 1,
            (Math.random() - 0.5) * 3
          ]}
        >
          <boxGeometry args={[0.8, 1.2, 0.6]} />
          <meshLambertMaterial color={i < 3 ? "#0066ff" : "#ff0000"} />
        </mesh>
      ))}
    </group>
  );
}