import { Fans } from "./Fans";

export function Stadium() {
  console.log("🏟️ STADIUM COMPONENT LOADED WITH FANS!");
  
  return (
    <group>
      {/* Stadium Structure */}
      <mesh position={[0, 5, 30]} castShadow>
        <boxGeometry args={[120, 10, 5]} />
        <meshLambertMaterial color="#8B4513" />
      </mesh>
      <mesh position={[0, 5, -30]} castShadow>
        <boxGeometry args={[120, 10, 5]} />
        <meshLambertMaterial color="#8B4513" />
      </mesh>
      <mesh position={[60, 5, 0]} castShadow>
        <boxGeometry args={[5, 10, 60]} />
        <meshLambertMaterial color="#8B4513" />
      </mesh>
      <mesh position={[-60, 5, 0]} castShadow>
        <boxGeometry args={[5, 10, 60]} />
        <meshLambertMaterial color="#8B4513" />
      </mesh>
      
      {/* Stadium Fans - Multiple sections */}
      <Fans position={[0, 8, 25]} color="#0066ff" count={50} />
      <Fans position={[0, 8, -25]} color="#ff0000" count={50} />
      <Fans position={[55, 8, 0]} color="#0066ff" count={30} />
      <Fans position={[-55, 8, 0]} color="#ff0000" count={30} />
    </group>
  );
}