import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { useRugby } from "../../lib/stores/useRugby";
import * as THREE from "three";

export function Stadium() {
  const { homeScore, awayScore } = useRugby();
  const stadiumRef = useRef<THREE.Group>(null);
  const fanGroupsRef = useRef<THREE.Group[]>([]);

  // Stadium dimensions
  const fieldLength = 100;
  const fieldWidth = 70;
  const standHeight = 25;
  const standDepth = 15;

  // Simplified fan system for better performance (reduce from 4800 to 200 fans)
  const generateFans = useMemo(() => {
    const fans: { position: [number, number, number]; color: string; team: 'home' | 'away' }[] = [];
    
    // North Stand (Home fans - blue) - 50 fans instead of 1200
    for (let row = 0; row < 5; row++) {
      for (let seat = 0; seat < 10; seat++) {
        fans.push({
          position: [
            -25 + seat * 5,
            5 + row * 3,
            fieldWidth/2 + 10 + row * 2
          ],
          color: "#0066ff",
          team: 'home'
        });
      }
    }

    // South Stand (Away fans - red) - 50 fans instead of 1200
    for (let row = 0; row < 5; row++) {
      for (let seat = 0; seat < 10; seat++) {
        fans.push({
          position: [
            -25 + seat * 5,
            5 + row * 3,
            -fieldWidth/2 - 10 - row * 2
          ],
          color: "#ff0000",
          team: 'away'
        });
      }
    }

    // East Stand (Mixed fans) - 50 fans instead of 600
    for (let row = 0; row < 5; row++) {
      for (let seat = 0; seat < 10; seat++) {
        const isHome = Math.random() > 0.5;
        fans.push({
          position: [
            fieldLength/2 + 10 + row * 2,
            5 + row * 3,
            -20 + seat * 4
          ],
          color: isHome ? "#0066ff" : "#ff0000",
          team: isHome ? 'home' : 'away'
        });
      }
    }

    // West Stand (Mixed fans) - 50 fans instead of 600
    for (let row = 0; row < 5; row++) {
      for (let seat = 0; seat < 10; seat++) {
        const isHome = Math.random() > 0.5;
        fans.push({
          position: [
            -fieldLength/2 - 10 - row * 2,
            5 + row * 3,
            -20 + seat * 4
          ],
          color: isHome ? "#0066ff" : "#ff0000",
          team: isHome ? 'home' : 'away'
        });
      }
    }

    return fans;
  }, []);

  useFrame((state, delta) => {
    // Optimized fan animation with performance considerations
    const excitement = (homeScore + awayScore) * 0.1;
    const time = state.clock.elapsedTime;
    
    // Only animate every 3rd frame for better performance
    if (Math.floor(time * 60) % 3 !== 0) return;
    
    // Animate only visible fans (performance optimization)
    const maxAnimatedFans = Math.min(fanGroupsRef.current.length, 500);
    
    for (let i = 0; i < maxAnimatedFans; i++) {
      const group = fanGroupsRef.current[i];
      if (group) {
        const fan = generateFans[i];
        if (fan) {
          // Optimized animation calculations
          const teamExcitement = fan.team === 'home' ? homeScore * 0.2 : awayScore * 0.2;
          const waveIntensity = 0.05 + excitement + teamExcitement;
          
          // Smooth, efficient animation
          group.position.y = fan.position[1] + Math.sin(time * 1.5 + i * 0.05) * waveIntensity;
          group.rotation.z = Math.sin(time * 2 + i * 0.1) * 0.05 * waveIntensity;
        }
      }
    }
  });

  return (
    <group ref={stadiumRef}>
      {/* Stadium Structure */}
      
      {/* North Stand - Enhanced visibility */}
      <group position={[0, standHeight/2, fieldWidth/2 + standDepth/2 + 5]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[fieldLength + 20, standHeight, standDepth]} />
          <meshLambertMaterial color="#e0e0e0" />
        </mesh>
        {/* Stand roof */}
        <mesh position={[0, standHeight/2 + 2, -standDepth/4]} castShadow>
          <boxGeometry args={[fieldLength + 25, 3, standDepth + 5]} />
          <meshLambertMaterial color="#2c3e50" />
        </mesh>
        {/* Stand entrance */}
        <mesh position={[0, 2, standDepth/2]}>
          <boxGeometry args={[fieldLength + 15, 4, 1]} />
          <meshLambertMaterial color="#34495e" />
        </mesh>
      </group>

      {/* South Stand - Enhanced visibility */}
      <group position={[0, standHeight/2, -fieldWidth/2 - standDepth/2 - 5]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[fieldLength + 20, standHeight, standDepth]} />
          <meshLambertMaterial color="#e0e0e0" />
        </mesh>
        {/* Stand roof */}
        <mesh position={[0, standHeight/2 + 2, standDepth/4]} castShadow>
          <boxGeometry args={[fieldLength + 25, 3, standDepth + 5]} />
          <meshLambertMaterial color="#2c3e50" />
        </mesh>
        {/* Stand entrance */}
        <mesh position={[0, 2, -standDepth/2]}>
          <boxGeometry args={[fieldLength + 15, 4, 1]} />
          <meshLambertMaterial color="#34495e" />
        </mesh>
      </group>

      {/* East Stand - Enhanced visibility */}
      <group position={[fieldLength/2 + standDepth/2 + 5, standHeight/2, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[standDepth, standHeight, fieldWidth + 20]} />
          <meshLambertMaterial color="#e0e0e0" />
        </mesh>
        {/* Stand roof */}
        <mesh position={[-standDepth/4, standHeight/2 + 2, 0]} castShadow>
          <boxGeometry args={[standDepth + 5, 3, fieldWidth + 25]} />
          <meshLambertMaterial color="#2c3e50" />
        </mesh>
      </group>

      {/* West Stand - Enhanced visibility */}
      <group position={[-fieldLength/2 - standDepth/2 - 5, standHeight/2, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[standDepth, standHeight, fieldWidth + 20]} />
          <meshLambertMaterial color="#e0e0e0" />
        </mesh>
        {/* Stand roof */}
        <mesh position={[standDepth/4, standHeight/2 + 2, 0]} castShadow>
          <boxGeometry args={[standDepth + 5, 3, fieldWidth + 25]} />
          <meshLambertMaterial color="#2c3e50" />
        </mesh>
      </group>

      {/* Stadium Exterior Walls - More prominent */}
      {/* North exterior */}
      <mesh position={[0, 10, fieldWidth/2 + standDepth + 15]} castShadow>
        <boxGeometry args={[fieldLength + 40, 20, 6]} />
        <meshLambertMaterial color="#7f8c8d" />
      </mesh>
      
      {/* South exterior */}
      <mesh position={[0, 10, -fieldWidth/2 - standDepth - 15]} castShadow>
        <boxGeometry args={[fieldLength + 40, 20, 6]} />
        <meshLambertMaterial color="#7f8c8d" />
      </mesh>
      
      {/* East exterior */}
      <mesh position={[fieldLength/2 + standDepth + 15, 10, 0]} castShadow>
        <boxGeometry args={[6, 20, fieldWidth + 40]} />
        <meshLambertMaterial color="#7f8c8d" />
      </mesh>
      
      {/* West exterior */}
      <mesh position={[-fieldLength/2 - standDepth - 15, 10, 0]} castShadow>
        <boxGeometry args={[6, 20, fieldWidth + 40]} />
        <meshLambertMaterial color="#7f8c8d" />
      </mesh>
      
      {/* Stadium Floodlights */}
      <mesh position={[fieldLength/4, 35, fieldWidth/2 + 10]}>
        <cylinderGeometry args={[2, 2, 6]} />
        <meshLambertMaterial color="#ffffff" emissive="#ffff88" emissiveIntensity={0.3} />
      </mesh>
      <mesh position={[-fieldLength/4, 35, fieldWidth/2 + 10]}>
        <cylinderGeometry args={[2, 2, 6]} />
        <meshLambertMaterial color="#ffffff" emissive="#ffff88" emissiveIntensity={0.3} />
      </mesh>
      <mesh position={[fieldLength/4, 35, -fieldWidth/2 - 10]}>
        <cylinderGeometry args={[2, 2, 6]} />
        <meshLambertMaterial color="#ffffff" emissive="#ffff88" emissiveIntensity={0.3} />
      </mesh>
      <mesh position={[-fieldLength/4, 35, -fieldWidth/2 - 10]}>
        <cylinderGeometry args={[2, 2, 6]} />
        <meshLambertMaterial color="#ffffff" emissive="#ffff88" emissiveIntensity={0.3} />
      </mesh>

      {/* Fans in Stands */}
      {generateFans.map((fan, index) => (
        <group
          key={index}
          ref={(ref) => {
            if (ref) fanGroupsRef.current[index] = ref;
          }}
          position={fan.position}
        >
          {/* Fan body */}
          <mesh>
            <cylinderGeometry args={[0.15, 0.15, 0.8]} />
            <meshLambertMaterial color={fan.color} />
          </mesh>
          {/* Fan head */}
          <mesh position={[0, 0.6, 0]}>
            <sphereGeometry args={[0.12]} />
            <meshLambertMaterial color="#ffdbac" />
          </mesh>
          {/* Fan arms (sometimes raised) */}
          <mesh position={[0.2, 0.3, 0]} rotation={[0, 0, Math.random() * Math.PI/4]}>
            <cylinderGeometry args={[0.03, 0.03, 0.4]} />
            <meshLambertMaterial color="#ffdbac" />
          </mesh>
          <mesh position={[-0.2, 0.3, 0]} rotation={[0, 0, -Math.random() * Math.PI/4]}>
            <cylinderGeometry args={[0.03, 0.03, 0.4]} />
            <meshLambertMaterial color="#ffdbac" />
          </mesh>
        </group>
      ))}

      {/* Stadium Features */}
      
      {/* Goal Posts */}
      <group position={[0, 0, fieldWidth/2]}>
        <mesh position={[-3, 4, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 8]} />
          <meshLambertMaterial color="#ffffff" />
        </mesh>
        <mesh position={[3, 4, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 8]} />
          <meshLambertMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0, 8, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 6]} />
          <meshLambertMaterial color="#ffffff" />
        </mesh>
      </group>

      <group position={[0, 0, -fieldWidth/2]}>
        <mesh position={[-3, 4, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 8]} />
          <meshLambertMaterial color="#ffffff" />
        </mesh>
        <mesh position={[3, 4, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 8]} />
          <meshLambertMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0, 8, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 6]} />
          <meshLambertMaterial color="#ffffff" />
        </mesh>
      </group>

      {/* Floodlights */}
      {[
        [-fieldLength/2 - 20, 35, fieldWidth/2 + 20],
        [fieldLength/2 + 20, 35, fieldWidth/2 + 20],
        [-fieldLength/2 - 20, 35, -fieldWidth/2 - 20],
        [fieldLength/2 + 20, 35, -fieldWidth/2 - 20]
      ].map((pos, i) => (
        <group key={i} position={pos}>
          {/* Light pole */}
          <mesh>
            <cylinderGeometry args={[0.5, 0.8, 35]} />
            <meshLambertMaterial color="#666666" />
          </mesh>
          {/* Light fixture */}
          <mesh position={[0, 17, 0]}>
            <boxGeometry args={[3, 1, 2]} />
            <meshLambertMaterial color="#ffff88" emissive="#ffff44" />
          </mesh>
          {/* Light beam */}
          <spotLight
            position={new THREE.Vector3(0, 15, 0)}
            intensity={0.3}
            angle={Math.PI / 4}
            penumbra={0.3}
            distance={100}
            color="#ffffff"
          />
        </group>
      ))}

      {/* Scoreboard */}
      <group position={[0, 30, fieldWidth/2 + 25]}>
        <mesh>
          <boxGeometry args={[20, 8, 2]} />
          <meshLambertMaterial color="#000033" emissive="#001122" />
        </mesh>
        {/* Score display effect */}
        <mesh position={[0, 0, 1.1]}>
          <planeGeometry args={[18, 6]} />
          <meshLambertMaterial color="#00ff00" emissive="#004400" />
        </mesh>
      </group>

      {/* Stadium Atmosphere Effects */}
      
      {/* Confetti when goals are scored */}
      {(homeScore > 0 || awayScore > 0) && (
        <group>
          {Array.from({ length: 100 }, (_, i) => (
            <mesh
              key={i}
              position={[
                (Math.random() - 0.5) * 100,
                Math.random() * 20 + 10,
                (Math.random() - 0.5) * 70
              ]}
            >
              <boxGeometry args={[0.1, 0.1, 0.02]} />
              <meshLambertMaterial color={Math.random() > 0.5 ? "#ff0000" : "#0066ff"} />
            </mesh>
          ))}
        </group>
      )}

      {/* Stadium Sound Effects Visualization */}
      <group>
        {/* Sound waves from crowd */}
        {Array.from({ length: 5 }, (_, i) => (
          <mesh
            key={i}
            position={[0, 15, 0]}
            scale={[1 + i * 0.3, 1 + i * 0.3, 1 + i * 0.3]}
          >
            <sphereGeometry args={[20, 8, 8]} />
            <meshLambertMaterial
              color="#ffffff"
              transparent
              opacity={0.02 - i * 0.003}
              wireframe
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}