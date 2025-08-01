import { useTexture } from "@react-three/drei";
import * as THREE from "three";

export function RugbyField() {
  const grassTexture = useTexture("/textures/grass.png");
  
  // Configure grass texture
  grassTexture.wrapS = grassTexture.wrapT = THREE.RepeatWrapping;
  grassTexture.repeat.set(20, 10);

  return (
    <group>
      {/* Main field */}
      <mesh receiveShadow position={[0, -0.1, 0]}>
        <boxGeometry args={[100, 0.2, 60]} />
        <meshLambertMaterial map={grassTexture} />
      </mesh>

      {/* Goal posts - Home */}
      <group position={[-48, 0, 0]}>
        <mesh position={[0, 5, -3]}>
          <cylinderGeometry args={[0.1, 0.1, 10]} />
          <meshLambertMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0, 5, 3]}>
          <cylinderGeometry args={[0.1, 0.1, 10]} />
          <meshLambertMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0, 9, 0]}>
          <boxGeometry args={[0.2, 0.2, 6]} />
          <meshLambertMaterial color="#ffffff" />
        </mesh>
      </group>

      {/* Goal posts - Away */}
      <group position={[48, 0, 0]}>
        <mesh position={[0, 5, -3]}>
          <cylinderGeometry args={[0.1, 0.1, 10]} />
          <meshLambertMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0, 5, 3]}>
          <cylinderGeometry args={[0.1, 0.1, 10]} />
          <meshLambertMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0, 9, 0]}>
          <boxGeometry args={[0.2, 0.2, 6]} />
          <meshLambertMaterial color="#ffffff" />
        </mesh>
      </group>

      {/* Field markings */}
      {/* Try lines */}
      <mesh position={[-45, 0.01, 0]}>
        <boxGeometry args={[0.2, 0.02, 60]} />
        <meshLambertMaterial color="#ffffff" />
      </mesh>
      <mesh position={[45, 0.01, 0]}>
        <boxGeometry args={[0.2, 0.02, 60]} />
        <meshLambertMaterial color="#ffffff" />
      </mesh>

      {/* Center line */}
      <mesh position={[0, 0.01, 0]}>
        <boxGeometry args={[0.2, 0.02, 60]} />
        <meshLambertMaterial color="#ffffff" />
      </mesh>

      {/* 22-meter lines */}
      <mesh position={[-22, 0.01, 0]}>
        <boxGeometry args={[0.2, 0.02, 60]} />
        <meshLambertMaterial color="#ffffff" />
      </mesh>
      <mesh position={[22, 0.01, 0]}>
        <boxGeometry args={[0.2, 0.02, 60]} />
        <meshLambertMaterial color="#ffffff" />
      </mesh>

      {/* Sidelines */}
      <mesh position={[0, 0.01, -29.9]}>
        <boxGeometry args={[100, 0.02, 0.2]} />
        <meshLambertMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0, 0.01, 29.9]}>
        <boxGeometry args={[100, 0.02, 0.2]} />
        <meshLambertMaterial color="#ffffff" />
      </mesh>
    </group>
  );
}
