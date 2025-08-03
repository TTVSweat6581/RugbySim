import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useRugby } from "../../lib/stores/useRugby";
import * as THREE from "three";

export function ConversionTee() {
  const meshRef = useRef<THREE.Group>(null);
  const { awaitingConversion, conversionTeePosition } = useRugby();

  useFrame((state) => {
    if (meshRef.current && awaitingConversion) {
      // Gentle glow animation
      const intensity = 0.3 + Math.sin(state.clock.elapsedTime * 2) * 0.2;
      meshRef.current.children.forEach((child) => {
        if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshLambertMaterial) {
          child.material.emissiveIntensity = intensity;
        }
      });
    }
  });

  if (!awaitingConversion) return null;

  return (
    <group ref={meshRef} position={[conversionTeePosition.x, conversionTeePosition.y, conversionTeePosition.z]}>
      {/* Tee base */}
      <mesh position={[0, -0.25, 0]} castShadow>
        <cylinderGeometry args={[0.3, 0.4, 0.5]} />
        <meshLambertMaterial color="#8B4513" emissive="#8B4513" emissiveIntensity={0.1} />
      </mesh>
      
      {/* Tee top (where ball sits) */}
      <mesh position={[0, 0.05, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.15, 0.1]} />
        <meshLambertMaterial color="#654321" emissive="#654321" emissiveIntensity={0.2} />
      </mesh>
      
      {/* Goal post indicators (visual guide) */}
      <mesh position={[45, 5, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 1]} />
        <meshLambertMaterial color="#ffff00" emissive="#ffff00" emissiveIntensity={0.5} />
      </mesh>
      <mesh position={[45, 5, -2]}>
        <cylinderGeometry args={[0.05, 0.05, 1]} />
        <meshLambertMaterial color="#ffff00" emissive="#ffff00" emissiveIntensity={0.5} />
      </mesh>
      
      {/* Conversion zone indicator */}
      <mesh position={[0, 0.01, 0]}>
        <ringGeometry args={[2, 2.5]} />
        <meshLambertMaterial color="#ffff00" emissive="#ffff00" emissiveIntensity={0.3} transparent opacity={0.3} />
      </mesh>
      
      {/* Power meter visual guide */}
      <mesh position={[0, 3, 0]}>
        <boxGeometry args={[0.2, 2, 0.1]} />
        <meshLambertMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.2} transparent opacity={0.7} />
      </mesh>
    </group>
  );
}