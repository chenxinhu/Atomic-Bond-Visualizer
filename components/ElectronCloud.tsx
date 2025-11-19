import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface ElectronCloudProps {
  color: string;
  radius: number; // Effectively the standard deviation or "size" of the orbital
  particleCount?: number;
  opacity?: number;
  position?: [number, number, number];
  label?: string;
  shape?: 'sphere' | 'lobe'; // Sphere for s-orbital/core, Lobe for bonds/lone-pairs
  rotation?: [number, number, number];
  animate?: boolean;
  showOrbital?: boolean;
}

// Generate a soft glow texture for particles to look like probability density
const getCloudTexture = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 32;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.4, 'rgba(255, 255, 255, 0.5)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 32, 32);
  
  const texture = new THREE.CanvasTexture(canvas);
  texture.premultiplyAlpha = true;
  return texture;
};

export const ElectronCloud: React.FC<ElectronCloudProps> = ({
  color,
  radius,
  particleCount = 1500,
  opacity = 0.6,
  position = [0, 0, 0],
  label,
  shape = 'sphere',
  rotation = [0, 0, 0],
  animate = true,
  showOrbital = false
}) => {
  const pointsRef = useRef<THREE.Points>(null);
  const orbitalMeshRef = useRef<THREE.Mesh>(null);
  const texture = useMemo(() => getCloudTexture(), []);

  // Generate particles based on probability distribution
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      // Scientific-ish distribution:
      // For 1s orbital, P(r) ~ e^(-2r). 
      // We approximate with a mix of Gaussian and Exponential for visual clarity.
      
      // Random direction
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      
      // Random radius with probability density function
      // Using a simple exponential decay approximation: r = -ln(U) * scale
      // This creates a dense core and diffuse exterior
      const u = Math.random();
      let r = -Math.log(u) * radius * 0.6; // 0.6 is a scaling factor to match visual expectations
      
      // Clamp very far particles to keep scene clean
      if (r > radius * 2.5) r = radius * 2.5;

      let x, y, z;

      if (shape === 'lobe') {
        // Stretch along Y axis to create a lobe/dumbbell shape for bonding/lone pairs
        x = r * Math.sin(phi) * Math.cos(theta) * 0.6; // Narrower
        y = r * Math.cos(phi) * 1.2; // Longer
        z = r * Math.sin(phi) * Math.sin(theta) * 0.6; // Narrower
        
        // Shift slightly up so pivot is at one end (0,0,0) if it's a bond lobe
        y += r * 0.5; 
      } else {
        // Sphere
        x = r * Math.sin(phi) * Math.cos(theta);
        y = r * Math.sin(phi) * Math.sin(theta);
        z = r * Math.cos(phi);
      }

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      // Core particles are smaller, outer ones slightly larger but more transparent (handled by material alpha)
      sizes[i] = Math.random() * 0.5 + 0.5; 
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    return geo;
  }, [particleCount, radius, shape]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    
    if (pointsRef.current && animate) {
      // Subtle jitter to simulate quantum fluctuation / "alive" cloud
      pointsRef.current.rotation.y += 0.001;
      pointsRef.current.rotation.z += 0.0005;
      
      // Breathing effect for points
      const scale = 1 + Math.sin(t * 1.5) * 0.03;
      pointsRef.current.scale.set(scale, scale, scale);
    }

    if (orbitalMeshRef.current && animate) {
      // Breathing effect for orbital mesh (synced slightly differently)
      const scale = 1 + Math.sin(t * 1.2) * 0.01;
      // We apply the breathing scale on top of the geometry scale (which is handled by args or prop)
      // But since we use hardcoded scale in render for lobes, we just modify the group or mesh scale uniformly
      // Note: Lobe shape is handled by transform in render, so uniform scale is safe
      orbitalMeshRef.current.scale.setScalar(scale);
    }
  });

  return (
    <group position={position} rotation={rotation}>
      {/* Nucleus */}
      <mesh>
        <sphereGeometry args={[radius * 0.15, 16, 16]} />
        <meshStandardMaterial 
          color={color} 
          emissive={color} 
          emissiveIntensity={1}
          toneMapped={false}
        />
      </mesh>

      {/* Electron Cloud Particles */}
      <points ref={pointsRef} geometry={geometry}>
        <pointsMaterial
          size={0.15}
          color={color}
          transparent
          opacity={opacity}
          map={texture || undefined}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          sizeAttenuation={true}
        />
      </points>

      {/* Orbital Shell (Scientific Boundary) */}
      {showOrbital && (
        <mesh 
          ref={orbitalMeshRef}
          // If shape is lobe, we construct the transform to match the particle distribution logic:
          // Particles: x*0.6, y*1.2, z*0.6, y shifted by +0.5r
          // So Mesh: Sphere(r) scaled by [0.6, 1.2, 0.6] shifted by [0, 0.5r, 0]
          position={shape === 'lobe' ? [0, radius * 0.5, 0] : [0, 0, 0]}
          scale={shape === 'lobe' ? [0.6, 1.2, 0.6] : [1, 1, 1]}
        >
          <sphereGeometry args={[radius, 32, 32]} />
          <meshBasicMaterial 
            color={color} 
            wireframe 
            transparent 
            opacity={Math.min(opacity * 0.8, 0.3)} // Slightly fainter than the cloud max
          />
        </mesh>
      )}

      {/* Label */}
      {label && (
        <group position={[0, radius * 1.2, 0]}>
           {/* Billboarding text */}
        </group>
      )}
    </group>
  );
};