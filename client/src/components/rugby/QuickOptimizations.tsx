import { useEffect } from "react";

// Quick performance optimizations that don't require complex components
export function QuickOptimizations() {
  useEffect(() => {
    // Disable texture filtering for better performance
    const canvas = document.querySelector('canvas');
    if (canvas) {
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
      if (gl) {
        // Optimize WebGL settings
        gl.disable(gl.DITHER);
        gl.hint(gl.FRAGMENT_SHADER_DERIVATIVE_HINT, gl.FASTEST);
      }
    }

    // Optimize React rendering
    if (typeof window !== 'undefined') {
      // Reduce React update frequency during gameplay
      const originalRequestAnimationFrame = window.requestAnimationFrame;
      let frameSkip = 0;
      
      window.requestAnimationFrame = (callback) => {
        frameSkip++;
        if (frameSkip % 2 === 0) { // Skip every other frame for UI updates
          return originalRequestAnimationFrame(callback);
        }
        return 0;
      };

      // Cleanup
      return () => {
        window.requestAnimationFrame = originalRequestAnimationFrame;
      };
    }
  }, []);

  return null;
}

// Simple performance monitoring
export function SimplePerformanceMonitor() {
  useEffect(() => {
    let frameCount = 0;
    let lastTime = performance.now();
    
    const monitor = () => {
      frameCount++;
      const currentTime = performance.now();
      
      if (currentTime - lastTime >= 5000) { // Every 5 seconds
        const fps = Math.round((frameCount * 1000) / (currentTime - lastTime));
        
        if (fps < 20) {
          console.warn(`🎯 Performance: ${fps}fps - Consider reducing quality`);
          // Dispatch performance warning
          document.dispatchEvent(new CustomEvent('lowPerformance', { 
            detail: { fps, severity: fps < 15 ? 'critical' : 'warning' }
          }));
        } else if (fps > 50) {
          console.log(`🎯 Performance: ${fps}fps - Good performance`);
        }
        
        frameCount = 0;
        lastTime = currentTime;
      }
      
      requestAnimationFrame(monitor);
    };
    
    const animationId = requestAnimationFrame(monitor);
    
    return () => cancelAnimationFrame(animationId);
  }, []);

  return null;
}