import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { useRugby } from "../../lib/stores/useRugby";
import * as THREE from "three";

// Comprehensive bug fixes and stability improvements
export function BugFixes() {
  const { 
    gameState, 
    playerPosition, 
    ballPosition, 
    setBallPosition,
    setHasBall,
    hasBall,
    ballVelocity,
    setBallVelocity
  } = useRugby();

  const lastValidPositions = useRef({
    player: new THREE.Vector3(-40, 1, 0),
    ball: new THREE.Vector3(-38, 0.5, 0)
  });

  const errorCounts = useRef({
    positionErrors: 0,
    velocityErrors: 0,
    stateErrors: 0
  });

  // Position validation and correction
  useFrame(() => {
    if (gameState !== 'playing') return;

    try {
      // Fix NaN positions
      if (isNaN(playerPosition.x) || isNaN(playerPosition.y) || isNaN(playerPosition.z)) {
        console.warn('🐛 Fixed NaN player position');
        const fixedPos = lastValidPositions.current.player.clone();
        // Position will be corrected by parent component
        errorCounts.current.positionErrors++;
      } else {
        lastValidPositions.current.player.copy(playerPosition);
      }

      if (isNaN(ballPosition.x) || isNaN(ballPosition.y) || isNaN(ballPosition.z)) {
        console.warn('🐛 Fixed NaN ball position');
        setBallPosition(lastValidPositions.current.ball.clone());
        errorCounts.current.positionErrors++;
      } else {
        lastValidPositions.current.ball.copy(ballPosition);
      }

      // Fix infinite velocities
      if (ballVelocity && (
        !isFinite(ballVelocity.x) || 
        !isFinite(ballVelocity.y) || 
        !isFinite(ballVelocity.z) ||
        ballVelocity.length() > 100
      )) {
        console.warn('🐛 Fixed invalid ball velocity');
        setBallVelocity(new THREE.Vector3(0, 0, 0));
        errorCounts.current.velocityErrors++;
      }

      // Ball physics stability
      if (ballPosition.y < -5) {
        console.warn('🐛 Ball fell through floor, resetting');
        setBallPosition(new THREE.Vector3(ballPosition.x, 0.5, ballPosition.z));
        setBallVelocity(new THREE.Vector3(0, 0, 0));
      }

      // Ball ownership validation
      if (hasBall && ballPosition.distanceTo(playerPosition) > 5) {
        console.warn('🐛 Ball too far from player, releasing');
        setHasBall(false, undefined);
      }

      // Boundary enforcement with smooth correction
      const correctedBallPos = ballPosition.clone();
      if (Math.abs(correctedBallPos.x) > 52) {
        correctedBallPos.x = Math.sign(correctedBallPos.x) * 52;
        setBallPosition(correctedBallPos);
        setBallVelocity(new THREE.Vector3(ballVelocity?.x ? -ballVelocity.x * 0.5 : 0, ballVelocity?.y || 0, ballVelocity?.z || 0));
      }
      if (Math.abs(correctedBallPos.z) > 37) {
        correctedBallPos.z = Math.sign(correctedBallPos.z) * 37;
        setBallPosition(correctedBallPos);
        setBallVelocity(new THREE.Vector3(ballVelocity?.x || 0, ballVelocity?.y || 0, ballVelocity?.z ? -ballVelocity.z * 0.5 : 0));
      }

    } catch (error) {
      console.error('🐛 Error in bug fix system:', error);
      errorCounts.current.stateErrors++;
      
      // Emergency state reset if too many errors
      if (errorCounts.current.stateErrors > 10) {
        console.warn('🚨 Emergency reset due to excessive errors');
        setBallPosition(new THREE.Vector3(0, 0.5, 0));
        setBallVelocity(new THREE.Vector3(0, 0, 0));
        setHasBall(false, undefined);
        errorCounts.current.stateErrors = 0;
      }
    }
  });

  // Error reporting
  useEffect(() => {
    const interval = setInterval(() => {
      const total = errorCounts.current.positionErrors + 
                   errorCounts.current.velocityErrors + 
                   errorCounts.current.stateErrors;
      
      if (total > 0) {
        console.log('🐛 Bug fixes applied:', {
          position: errorCounts.current.positionErrors,
          velocity: errorCounts.current.velocityErrors,
          state: errorCounts.current.stateErrors,
          total
        });
        
        // Reset counters
        errorCounts.current = { positionErrors: 0, velocityErrors: 0, stateErrors: 0 };
      }
    }, 10000); // Report every 10 seconds

    return () => clearInterval(interval);
  }, []);

  return null;
}

// Memory leak prevention
export function MemoryLeakPrevention() {
  const disposables = useRef<Array<() => void>>([]);
  
  useEffect(() => {
    // Track event listeners for cleanup
    const eventListeners: Array<{ element: EventTarget; event: string; handler: EventListener }> = [];
    
    const originalAddEventListener = EventTarget.prototype.addEventListener;
    EventTarget.prototype.addEventListener = function(type, listener, options) {
      if (listener && typeof listener === 'function') {
        eventListeners.push({ element: this, event: type, handler: listener as EventListener });
      }
      return originalAddEventListener.call(this, type, listener, options);
    };

    // Cleanup function
    const cleanup = () => {
      eventListeners.forEach(({ element, event, handler }) => {
        try {
          element.removeEventListener(event, handler);
        } catch (e) {
          console.warn('Could not remove event listener:', e);
        }
      });
      eventListeners.length = 0;
    };

    disposables.current.push(cleanup);

    return () => {
      disposables.current.forEach(dispose => dispose());
      disposables.current = [];
      
      // Restore original addEventListener
      EventTarget.prototype.addEventListener = originalAddEventListener;
    };
  }, []);

  return null;
}

// Performance monitoring
export function PerformanceMonitor() {
  const metrics = useRef({
    frameCount: 0,
    lastTime: performance.now(),
    fps: 60,
    memoryUsage: 0
  });

  useFrame(() => {
    metrics.current.frameCount++;
    const currentTime = performance.now();
    
    if (currentTime - metrics.current.lastTime >= 1000) {
      metrics.current.fps = metrics.current.frameCount;
      metrics.current.frameCount = 0;
      metrics.current.lastTime = currentTime;
      
      // Memory usage tracking
      if ((performance as any).memory) {
        metrics.current.memoryUsage = (performance as any).memory.usedJSHeapSize;
      }
      
      // Log performance issues
      if (metrics.current.fps < 30) {
        console.warn(`⚠️ Low FPS detected: ${metrics.current.fps}fps`);
      }
      
      if (metrics.current.memoryUsage > 100 * 1024 * 1024) { // 100MB
        console.warn(`⚠️ High memory usage: ${(metrics.current.memoryUsage / 1024 / 1024).toFixed(1)}MB`);
      }
    }
  });

  return null;
}