import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface WeatherProps {
  type: 'sunny' | 'rainy' | 'windy';
  intensity: number;
}

export function Weather({ type, intensity }: WeatherProps) {
  const rainRef = useRef<THREE.Points>(null);
  
  // Create rain particles
  const rainGeometry = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(1000 * 3);
    
    for (let i = 0; i < 1000; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 100;
      positions[i * 3 + 1] = Math.random() * 50;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 100;
    }
    
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geometry;
  }, []);

  useFrame((state) => {
    if (rainRef.current && type === 'rainy') {
      const positions = rainRef.current.geometry.attributes.position.array as Float32Array;
      
      for (let i = 0; i < positions.length; i += 3) {
        positions[i + 1] -= intensity * 0.5;
        if (positions[i + 1] < 0) {
          positions[i + 1] = 50;
        }
      }
      
      rainRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  if (type === 'rainy') {
    return (
      <points ref={rainRef}>
        <bufferGeometry attach="geometry" {...rainGeometry} />
        <pointsMaterial attach="material" color="#87CEEB" size={0.1} transparent opacity={0.6} />
      </points>
    );
  }

  return null;
}