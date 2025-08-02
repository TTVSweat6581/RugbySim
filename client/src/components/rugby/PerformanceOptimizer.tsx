import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

// Performance monitoring and optimization component
export function PerformanceOptimizer() {
  const frameTimeRef = useRef<number[]>([]);
  const lastFrameTime = useRef(performance.now());
  const optimizationLevel = useRef(0);

  useFrame(() => {
    const currentTime = performance.now();
    const deltaTime = currentTime - lastFrameTime.current;
    lastFrameTime.current = currentTime;

    // Track frame times for performance monitoring
    frameTimeRef.current.push(deltaTime);
    if (frameTimeRef.current.length > 60) {
      frameTimeRef.current.shift();
    }

    // Calculate average FPS
    const avgFrameTime = frameTimeRef.current.reduce((a, b) => a + b, 0) / frameTimeRef.current.length;
    const fps = 1000 / avgFrameTime;

    // Dynamic quality adjustment based on performance
    if (fps < 30 && optimizationLevel.current < 3) {
      optimizationLevel.current++;
      console.log(`🎮 Performance optimization level: ${optimizationLevel.current}`);
      
      // Apply performance optimizations
      switch (optimizationLevel.current) {
        case 1:
          // Reduce shadow quality
          document.dispatchEvent(new CustomEvent('optimizePerformance', { 
            detail: { level: 1, action: 'reduceShadows' }
          }));
          break;
        case 2:
          // Reduce particle count
          document.dispatchEvent(new CustomEvent('optimizePerformance', { 
            detail: { level: 2, action: 'reduceParticles' }
          }));
          break;
        case 3:
          // Simplify geometry
          document.dispatchEvent(new CustomEvent('optimizePerformance', { 
            detail: { level: 3, action: 'simplifyGeometry' }
          }));
          break;
      }
    } else if (fps > 50 && optimizationLevel.current > 0) {
      optimizationLevel.current--;
      console.log(`🎮 Performance restored, level: ${optimizationLevel.current}`);
    }
  });

  return null;
}

// Memory management utilities
export class MemoryManager {
  private static instance: MemoryManager;
  private disposableObjects: THREE.Object3D[] = [];
  private textures: THREE.Texture[] = [];
  private geometries: THREE.BufferGeometry[] = [];
  private materials: THREE.Material[] = [];

  static getInstance(): MemoryManager {
    if (!MemoryManager.instance) {
      MemoryManager.instance = new MemoryManager();
    }
    return MemoryManager.instance;
  }

  addDisposable(object: THREE.Object3D) {
    this.disposableObjects.push(object);
  }

  addTexture(texture: THREE.Texture) {
    this.textures.push(texture);
  }

  addGeometry(geometry: THREE.BufferGeometry) {
    this.geometries.push(geometry);
  }

  addMaterial(material: THREE.Material) {
    this.materials.push(material);
  }

  cleanup() {
    // Dispose of all tracked objects
    this.disposableObjects.forEach(obj => {
      if (obj.parent) obj.parent.remove(obj);
    });
    
    this.textures.forEach(texture => texture.dispose());
    this.geometries.forEach(geometry => geometry.dispose());
    this.materials.forEach(material => material.dispose());

    // Clear arrays
    this.disposableObjects = [];
    this.textures = [];
    this.geometries = [];
    this.materials = [];

    // Force garbage collection if available
    if (window.gc) {
      window.gc();
    }
  }

  getMemoryUsage() {
    return {
      objects: this.disposableObjects.length,
      textures: this.textures.length,
      geometries: this.geometries.length,
      materials: this.materials.length
    };
  }
}