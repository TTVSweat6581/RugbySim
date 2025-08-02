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
      
      {/* Stadium Fans */}
      <Fans />
    </group>
  );
}