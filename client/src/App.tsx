import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useState } from "react";
import { KeyboardControls } from "@react-three/drei";
import "@fontsource/inter";
import { GameScene } from "./components/rugby/GameScene";
import { GameUI } from "./components/rugby/GameUI";
import { CameraControls } from "./components/rugby/CameraControls";
import { MainMenu } from "./components/rugby/MainMenu";
import { TournamentUI } from "./components/rugby/TournamentUI";
import { TeamSelection } from "./components/rugby/TeamSelection";
import { FeatureStatus } from "./components/rugby/FeatureStatus";
import { useRugby } from "./lib/stores/useRugby";
import { useAudio } from "./lib/stores/useAudio";

// Define control keys for the rugby game
enum Controls {
  forward = 'forward',
  backward = 'backward',
  leftward = 'leftward',
  rightward = 'rightward',
  pass = 'pass',
  kick = 'kick',
  tackle = 'tackle',
  sprint = 'sprint',
  score = 'score',
}

const controls = [
  { name: Controls.forward, keys: ["KeyW", "ArrowUp"] },
  { name: Controls.backward, keys: ["KeyS", "ArrowDown"] },
  { name: Controls.leftward, keys: ["KeyA", "ArrowLeft"] },
  { name: Controls.rightward, keys: ["KeyD", "ArrowRight"] },
  { name: Controls.pass, keys: ["KeyJ"] },
  { name: Controls.kick, keys: ["KeyK"] },
  { name: Controls.tackle, keys: ["KeyL"] },
  { name: Controls.sprint, keys: ["Space"] },
  { name: Controls.score, keys: ["KeyE"] },
];

// Main App component
function App() {
  const [showCanvas, setShowCanvas] = useState(false);
  const { gameMode, setGameMode, setSelectedTeams, setTeamNames, setTeamColors, startQuickMatch } = useRugby();
  const { setBackgroundMusic, setHitSound, setSuccessSound } = useAudio();
  
  // Reduced app logging for performance

  // Initialize audio
  useEffect(() => {
    const bgMusic = new Audio('/sounds/background.mp3');
    const hitSfx = new Audio('/sounds/hit.mp3');
    const successSfx = new Audio('/sounds/success.mp3');
    
    bgMusic.loop = true;
    bgMusic.volume = 0.3;
    
    setBackgroundMusic(bgMusic);
    setHitSound(hitSfx);
    setSuccessSound(successSfx);
    
    setShowCanvas(true);
  }, [setBackgroundMusic, setHitSound, setSuccessSound]);

  // Team selection handler
  const handleTeamSelected = (homeTeam: any, awayTeam: any) => {
    setSelectedTeams(homeTeam.id, awayTeam.id);
    setTeamNames(homeTeam.name, awayTeam.name);
    setTeamColors(homeTeam.primaryColor, awayTeam.primaryColor);
    startQuickMatch();
  };

  // Show team selection screen outside Canvas
  if (gameMode === "team-selection") {
    return (
      <TeamSelection 
        onTeamSelected={handleTeamSelected}
        onBack={() => setGameMode("menu")}
      />
    );
  }

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden' }}>
      {showCanvas && (
        <KeyboardControls map={controls}>
          <Canvas
            shadows
            camera={{
              position: [0, 15, 25],
              fov: 45,
              near: 0.1,
              far: 1000
            }}
            gl={{
              antialias: true,
              powerPreference: "high-performance"
            }}
          >
            <color attach="background" args={["#87CEEB"]} />
            
            <Suspense fallback={null}>
              <GameScene />
            </Suspense>
          </Canvas>
          <GameUI />
          <CameraControls />
          <MainMenu />
          <TournamentUI />
          <FeatureStatus />

        </KeyboardControls>
      )}
    </div>
  );
}

export default App;
