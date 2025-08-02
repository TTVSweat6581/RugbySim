import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { useRugby } from "../../lib/stores/useRugby";
import * as THREE from "three";

interface RugbyFormation {
  type: 'scrum' | 'lineout' | 'ruck' | 'maul' | 'breakdown';
  positions: THREE.Vector3[];
  active: boolean;
  duration: number;
}

export function RugbyTechniques() {
  const { gameState, gameMode, playerPosition, ballPosition } = useRugby();
  const [currentFormation, setCurrentFormation] = useState<RugbyFormation | null>(null);
  const [scrumPower, setScrumPower] = useState(0);
  const formationRef = useRef<THREE.Group>(null);

  // Scrum formation - 8 forwards in 3-2-3 formation
  const createScrum = (position: THREE.Vector3) => {
    const positions = [
      // Front row
      new THREE.Vector3(position.x - 1, position.y, position.z),     // Loosehead prop
      new THREE.Vector3(position.x, position.y, position.z),         // Hooker
      new THREE.Vector3(position.x + 1, position.y, position.z),     // Tighthead prop
      // Second row
      new THREE.Vector3(position.x - 0.5, position.y, position.z - 1), // Lock
      new THREE.Vector3(position.x + 0.5, position.y, position.z - 1), // Lock
      // Back row
      new THREE.Vector3(position.x - 1, position.y, position.z - 2),   // Blindside flanker
      new THREE.Vector3(position.x + 1, position.y, position.z - 2),   // Openside flanker
      new THREE.Vector3(position.x, position.y, position.z - 2.5),     // Number 8
    ];
    return positions;
  };

  // Lineout formation - forwards in a line
  const createLineout = (position: THREE.Vector3): THREE.Vector3[] => {
    const positions: THREE.Vector3[] = [];
    for (let i = 0; i < 7; i++) {
      positions.push(new THREE.Vector3(
        position.x, 
        position.y + (i === 1 || i === 3 || i === 5 ? 2 : 0), // Jumpers elevated
        position.z + i * 1.5
      ));
    }
    return positions;
  };

  // Ruck formation - players bound over the ball
  const createRuck = (position: THREE.Vector3): THREE.Vector3[] => {
    const positions: THREE.Vector3[] = [];
    const angles = [0, Math.PI/3, -Math.PI/3, Math.PI/2, -Math.PI/2];
    angles.forEach((angle, i) => {
      positions.push(new THREE.Vector3(
        position.x + Math.cos(angle) * 1.5,
        position.y,
        position.z + Math.sin(angle) * 1.5
      ));
    });
    return positions;
  };

  useFrame((state) => {
    if (gameState !== 'playing' || !currentFormation) return;

    // Animate scrum pushing
    if (currentFormation.type === 'scrum' && formationRef.current) {
      const pushForce = Math.sin(state.clock.elapsedTime * 2) * 0.1;
      formationRef.current.position.z += pushForce;
      setScrumPower(Math.abs(pushForce) * 100);
    }

    // Animate lineout jumping
    if (currentFormation.type === 'lineout' && formationRef.current) {
      formationRef.current.children.forEach((child, i) => {
        if (i === 1 || i === 3 || i === 5) { // Jumpers
          child.position.y = 1 + Math.sin(state.clock.elapsedTime * 3) * 0.5;
        }
      });
    }

    // Update formation duration
    setCurrentFormation(prev => {
      if (!prev) return null;
      const newDuration = prev.duration - 0.016; // ~60fps
      if (newDuration <= 0) return null;
      return { ...prev, duration: newDuration };
    });
  });

  if (gameMode !== 'quick-match' && gameMode !== 'tournament') return null;

  return (
    <group ref={formationRef}>
      {currentFormation && (
        <>
          {/* Formation markers */}
          {currentFormation.positions.map((pos, i) => (
            <mesh key={i} position={pos}>
              <cylinderGeometry args={[0.3, 0.3, 0.1]} />
              <meshLambertMaterial 
                color={
                  currentFormation.type === 'scrum' ? '#8B4513' :
                  currentFormation.type === 'lineout' ? '#4169E1' :
                  currentFormation.type === 'ruck' ? '#228B22' : '#FF6347'
                } 
              />
            </mesh>
          ))}

          {/* Formation indicators */}
          {currentFormation.type === 'scrum' && (
            <mesh position={[0, 2, 0]}>
              <planeGeometry args={[8, 2]} />
              <meshLambertMaterial color="#654321" transparent opacity={0.7} />
            </mesh>
          )}

          {currentFormation.type === 'lineout' && (
            <>
              {/* Lineout markers */}
              <mesh position={[45, 0.1, 0]} rotation={[-Math.PI/2, 0, 0]}>
                <planeGeometry args={[2, 15]} />
                <meshLambertMaterial color="#ffffff" transparent opacity={0.8} />
              </mesh>
              <mesh position={[-45, 0.1, 0]} rotation={[-Math.PI/2, 0, 0]}>
                <planeGeometry args={[2, 15]} />
                <meshLambertMaterial color="#ffffff" transparent opacity={0.8} />
              </mesh>
            </>
          )}
        </>
      )}

      {/* Rugby technique practice targets */}
      <group>
        {/* Tackle bags */}
        {Array.from({length: 3}, (_, i) => (
          <mesh key={`tackle-${i}`} position={[10 + i * 5, 1, 20]}>
            <cylinderGeometry args={[0.8, 0.8, 2]} />
            <meshLambertMaterial color="#8B4513" />
          </mesh>
        ))}

        {/* Ruck pads */}
        {Array.from({length: 2}, (_, i) => (
          <mesh key={`ruck-${i}`} position={[-10 - i * 5, 1, -20]}>
            <boxGeometry args={[1.5, 2, 0.3]} />
            <meshLambertMaterial color="#4169E1" />
          </mesh>
        ))}

        {/* Scrum machine */}
        <mesh position={[0, 1.5, -40]}>
          <boxGeometry args={[8, 3, 2]} />
          <meshLambertMaterial color="#2F4F4F" />
        </mesh>
      </group>
    </group>
  );
}

export function RugbyTechniqueUI() {
  const { gameState } = useRugby();
  const [selectedTechnique, setSelectedTechnique] = useState<string>('');

  if (gameState !== 'playing') return null;

  const techniques = [
    { id: 'tackle', name: 'Tackling', key: 'T', description: 'Low body position, wrap arms' },
    { id: 'ruck', name: 'Rucking', key: 'R', description: 'Drive over ball, stay bound' },
    { id: 'scrum', name: 'Scrummaging', key: 'S', description: 'Bind tight, drive forward' },
    { id: 'lineout', name: 'Lineout', key: 'L', description: 'Straight throw, clean catch' },
    { id: 'maul', name: 'Mauling', key: 'M', description: 'Stay bound, drive together' }
  ];

  return (
    <div className="fixed bottom-4 left-4 bg-black/80 text-white p-4 rounded-lg backdrop-blur-sm max-w-sm">
      <div className="text-lg font-bold mb-2 text-yellow-400">🏉 RUGBY TECHNIQUES</div>
      <div className="space-y-1 text-xs">
        {techniques.map(tech => (
          <div key={tech.id} className="flex items-center gap-2">
            <span className="bg-blue-600 px-2 py-1 rounded text-xs font-bold">{tech.key}</span>
            <span className="font-medium">{tech.name}</span>
            <span className="text-gray-400">- {tech.description}</span>
          </div>
        ))}
      </div>
      <div className="mt-3 text-xs text-gray-300">
        Press technique keys during play to execute proper rugby skills
      </div>
    </div>
  );
}