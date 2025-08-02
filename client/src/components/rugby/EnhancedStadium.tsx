import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { useRugby } from "../../lib/stores/useRugby";
import * as THREE from "three";

export function EnhancedStadium() {
  const { gameState, homeScore, awayScore } = useRugby();
  const crowdRef = useRef<THREE.Group>(null);
  const lightsRef = useRef<THREE.Group>(null);
  
  // Create stadium lights
  const stadiumLights = useMemo(() => {
    const positions = [];
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      positions.push({
        x: Math.cos(angle) * 60,
        y: 25,
        z: Math.sin(angle) * 40
      });
    }
    return positions;
  }, []);

  // Crowd animation based on game events
  useFrame((state) => {
    if (crowdRef.current && gameState === "playing") {
      const excitement = (homeScore + awayScore) * 0.1 + 0.5;
      const time = state.clock.elapsedTime;
      
      crowdRef.current.children.forEach((child, i) => {
        if (child instanceof THREE.Group) {
          child.rotation.y = Math.sin(time * 0.5 + i) * 0.1 * excitement;
          child.position.y = 8 + Math.sin(time * 2 + i) * 0.2 * excitement;
        }
      });
    }
    
    // Stadium lights flicker
    if (lightsRef.current) {
      lightsRef.current.children.forEach((light, i) => {
        if (light instanceof THREE.PointLight) {
          light.intensity = 2 + Math.sin(state.clock.elapsedTime * 10 + i) * 0.1;
        }
      });
    }
  });

  return (
    <group>
      {/* Stadium Structure */}
      <group>
        {/* Lower tier stands */}
        {[-1, 1].map((side) => (
          <mesh key={`lower-${side}`} position={[side * 55, 5, 0]} castShadow>
            <boxGeometry args={[10, 10, 120]} />
            <meshLambertMaterial color="#444444" />
          </mesh>
        ))}
        
        {/* Upper tier stands */}
        {[-1, 1].map((side) => (
          <mesh key={`upper-${side}`} position={[side * 60, 12, 0]} castShadow>
            <boxGeometry args={[8, 8, 100]} />
            <meshLambertMaterial color="#333333" />
          </mesh>
        ))}
        
        {/* End stands */}
        {[-1, 1].map((side) => (
          <mesh key={`end-${side}`} position={[0, 5, side * 65]} castShadow>
            <boxGeometry args={[80, 10, 10]} />
            <meshLambertMaterial color="#444444" />
          </mesh>
        ))}
      </group>

      {/* Stadium Lights */}
      <group ref={lightsRef}>
        {stadiumLights.map((pos, i) => (
          <group key={i} position={[pos.x, pos.y, pos.z]}>
            <pointLight intensity={2} distance={100} color="#ffffff" />
            <mesh>
              <cylinderGeometry args={[1, 1, 3]} />
              <meshLambertMaterial color="#222222" emissive="#444444" />
            </mesh>
          </group>
        ))}
      </group>

      {/* Animated Crowd */}
      <group ref={crowdRef}>
        {/* Home supporters (blue) */}
        {Array.from({ length: 50 }, (_, i) => {
          const fanPosition: [number, number, number] = [-50 + Math.random() * 10, 8, -50 + Math.random() * 100];
          return (
            <group key={`home-fan-${i}`} position={fanPosition}>
              <mesh>
                <boxGeometry args={[0.3, 0.8, 0.3]} />
                <meshLambertMaterial color="#0066ff" />
              </mesh>
              <mesh position={[0, 1, 0]}>
                <sphereGeometry args={[0.2, 6, 4]} />
                <meshLambertMaterial color="#ffdbac" />
              </mesh>
            </group>
          );
        })}
        
        {/* Away supporters (red) */}
        {Array.from({ length: 50 }, (_, i) => {
          const fanPosition: [number, number, number] = [50 - Math.random() * 10, 8, -50 + Math.random() * 100];
          return (
            <group key={`away-fan-${i}`} position={fanPosition}>
              <mesh>
                <boxGeometry args={[0.3, 0.8, 0.3]} />
                <meshLambertMaterial color="#ff0000" />
              </mesh>
              <mesh position={[0, 1, 0]}>
                <sphereGeometry args={[0.2, 6, 4]} />
                <meshLambertMaterial color="#ffdbac" />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* Giant Screens */}
      {[-1, 1].map((side) => (
        <group key={`screen-${side}`} position={[side * 45, 20, 0]}>
          <mesh>
            <planeGeometry args={[15, 10]} />
            <meshLambertMaterial color="#000011" emissive="#001122" />
          </mesh>
          {/* Score display effect */}
          <mesh position={[0, 0, 0.1]}>
            <planeGeometry args={[12, 6]} />
            <meshLambertMaterial 
              color="#ffffff" 
              emissive="#004400" 
              emissiveIntensity={0.3}
              transparent 
              opacity={0.8}
            />
          </mesh>
        </group>
      ))}

      {/* Corner flags */}
      {([
        [-45, 0, -55], [45, 0, -55],
        [-45, 0, 55], [45, 0, 55]
      ] as [number, number, number][]).map((pos, i) => (
        <group key={`flag-${i}`} position={pos}>
          <mesh>
            <cylinderGeometry args={[0.05, 0.05, 3]} />
            <meshLambertMaterial color="#ffffff" />
          </mesh>
          <mesh position={[0.5, 2, 0]}>
            <planeGeometry args={[0.8, 0.5]} />
            <meshLambertMaterial color={i % 2 === 0 ? "#ff0000" : "#0066ff"} />
          </mesh>
        </group>
      ))}
    </group>
  );
}