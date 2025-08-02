import { useEffect } from "react";
import { useRugby } from "../../lib/stores/useRugby";
import * as THREE from "three";

export function RugbyKeyControls() {
  const { 
    gameState, 
    playerPosition, 
    ballPosition, 
    setBallPosition, 
    setBallVelocity,
    playerStats,
    updatePlayerStat 
  } = useRugby();

  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (gameState !== 'playing') return;

      const key = event.key.toLowerCase();
      
      switch (key) {
        case 't': // Tackle technique
          console.log('🏉 Executing proper tackle technique');
          updatePlayerStat('tackles', 1);
          break;

        case 'r': // Ruck technique
          console.log('🏉 Joining ruck with proper binding');
          updatePlayerStat('rucks', 1);
          break;

        case 's': // Scrum technique
          console.log('🏉 Scrum formation - Drive low and hard!');
          updatePlayerStat('scrums', 1);
          break;

        case 'l': // Lineout technique
          console.log('🏉 Lineout throw - Straight and accurate');
          updatePlayerStat('lineouts', 1);
          
          // Simulate lineout throw
          const throwDistance = 15 + Math.random() * 10;
          const throwHeight = 3 + Math.random() * 2;
          setBallPosition(new THREE.Vector3(
            playerPosition.x,
            throwHeight,
            playerPosition.z + throwDistance
          ));
          setBallVelocity(new THREE.Vector3(0, -2, 0));
          break;

        case 'm': // Maul technique
          console.log('🏉 Maul formation - Stay bound and drive together');
          break;

        case 'f': // Flanker play
          console.log('🏉 Flanker technique - Quick to the breakdown');
          break;

        case 'h': // Hooker lineout throw
          console.log('🏉 Hooker lineout throw - Precision timing');
          break;

        case 'p': // Prop technique
          console.log('🏉 Prop technique - Low body position in scrum');
          break;

        case 'w': // Wing play
          console.log('🏉 Wing technique - Speed and finishing');
          break;

        case 'c': // Centre play
          console.log('🏉 Centre technique - Strong running and distribution');
          break;

        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [gameState, playerPosition, ballPosition, playerStats, setBallPosition, setBallVelocity, updatePlayerStat]);

  return null; // This is a pure input handler component
}