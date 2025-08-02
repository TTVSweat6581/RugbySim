import { useRef, useState, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { useRugby } from "../../lib/stores/useRugby";
import * as THREE from "three";

interface TrainingTarget {
  id: string;
  position: [number, number, number];
  hit: boolean;
  type: 'passing' | 'kicking';
}

export function TrainingMode() {
  const { gameMode } = useRugby();
  const [targets, setTargets] = useState<TrainingTarget[]>([]);
  const targetRefs = useRef<{ [key: string]: THREE.Mesh }>({});

  // Initialize training targets
  useEffect(() => {
    if (gameMode === 'training') {
      const newTargets: TrainingTarget[] = [];
      for (let i = 0; i < 5; i++) {
        newTargets.push({
          id: `target-${i}`,
          position: [
            -20 + Math.random() * 40,
            2 + Math.random() * 3,
            -30 + Math.random() * 60
          ],
          hit: false,
          type: Math.random() > 0.5 ? 'passing' : 'kicking'
        });
      }
      setTargets(newTargets);
    }
  }, [gameMode]);

  useFrame(() => {
    if (gameMode !== 'training') return;
    
    // Animate targets
    targets.forEach(target => {
      const ref = targetRefs.current[target.id];
      if (ref && !target.hit) {
        ref.rotation.y += 0.02;
        ref.position.y = target.position[1] + Math.sin(Date.now() * 0.003) * 0.3;
      }
    });
  });

  if (gameMode !== 'training') return null;

  return (
    <group>
      {/* Training Targets */}
      {targets.map(target => (
        <group key={target.id} position={target.position}>
          <mesh 
            ref={ref => { if (ref) targetRefs.current[target.id] = ref; }}
            visible={!target.hit}
          >
            <ringGeometry args={[0.8, 1.2, 8]} />
            <meshLambertMaterial 
              color={target.type === 'passing' ? "#00ff00" : "#ff6600"} 
              transparent
              opacity={0.8}
            />
          </mesh>
          
          {/* Target center */}
          <mesh position={[0, 0, 0.1]} visible={!target.hit}>
            <circleGeometry args={[0.3]} />
            <meshLambertMaterial color="#ffffff" />
          </mesh>
          
          {/* Target post */}
          <mesh position={[0, -1.5, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 3]} />
            <meshLambertMaterial color="#888888" />
          </mesh>
        </group>
      ))}
      
      {/* Training UI */}
      <mesh position={[0, 8, -40]}>
        <planeGeometry args={[20, 5]} />
        <meshLambertMaterial color="#000033" emissive="#001122" />
      </mesh>
    </group>
  );
}