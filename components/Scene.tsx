import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars, Environment, Float, Text } from '@react-three/drei';
import * as THREE from 'three';
import { ElectronCloud } from './ElectronCloud';
import { ATOM_COLORS } from '../types';

interface SceneProps {
  progress: number; // 0 to 1
  showOrbitals?: boolean;
}

const SceneContent: React.FC<SceneProps> = ({ progress, showOrbitals = false }) => {
  // --- Scientific Constants & Positions ---
  
  // Oxygen is larger, Oxygen atom radius approx 60pm (visual scale 1.2)
  const oxygenRadius = 1.2;
  // Hydrogen is smaller, Hydrogen atom radius approx 25pm (visual scale 0.7)
  const hydrogenRadius = 0.7;
  
  // Water Bond Angle: 104.5 degrees
  const angleRad = (104.5 / 2) * (Math.PI / 180);
  const bondLength = 2.0; // Distance O to H
  
  // --- Position Calculations ---
  
  // Target positions (Bonded state)
  const targetHX = Math.sin(angleRad) * bondLength;
  const targetHY = -Math.cos(angleRad) * bondLength;
  
  // Start positions (Separated state)
  // H atoms start far away
  const startHX = 6;
  const startHY = 3;
  
  // Animation Ease-out
  const ease = (t: number) => 1 - Math.pow(1 - t, 3);
  const easedProgress = ease(progress);

  // Interpolated positions
  const currentHX = THREE.MathUtils.lerp(startHX, targetHX, easedProgress);
  const currentHY = THREE.MathUtils.lerp(startHY, targetHY, easedProgress);
  
  const h1Pos: [number, number, number] = [-currentHX, currentHY, 0];
  const h2Pos: [number, number, number] = [currentHX, currentHY, 0];
  
  // --- Bonding Logic ---
  
  // Bond forms gradually as they get closer.
  const bondVisibilityThreshold = 0.5;
  const bondStrength = Math.max(0, (progress - bondVisibilityThreshold) / (1 - bondVisibilityThreshold));
  
  // Midpoints for bond clouds
  const bond1Pos: [number, number, number] = [h1Pos[0] * 0.4, h1Pos[1] * 0.4, 0];
  const bond2Pos: [number, number, number] = [h2Pos[0] * 0.4, h2Pos[1] * 0.4, 0];

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.2} />
      <pointLight position={[10, 10, 10]} intensity={1} color="#ffffff" />
      <pointLight position={[-10, -5, -10]} intensity={0.5} color="#3b82f6" />
      
      {/* Background */}
      <Stars radius={100} depth={50} count={7000} factor={4} saturation={0} fade speed={0.5} />
      <Environment preset="city" />

      <group position={[0, 0.5, 0]}>
        <Float speed={1.5} rotationIntensity={0.1} floatIntensity={0.2}>
          
          {/* --- OXYGEN ATOM --- */}
          <group>
             {/* 1. Core Electrons (1s) - RED */}
             <ElectronCloud
                position={[0, 0, 0]}
                radius={oxygenRadius * 0.9}
                color={ATOM_COLORS.oCore}
                particleCount={2000}
                opacity={0.4}
                showOrbital={showOrbitals}
              />
              
             {/* 2. Lone Pairs (sp3, 2 electrons each) - PURPLE */}
             <ElectronCloud
                position={[0, 0, 0]}
                shape="lobe"
                radius={oxygenRadius * 0.8}
                color={ATOM_COLORS.oLone} 
                particleCount={1200}
                opacity={0.3}
                rotation={[0.5, 0, -0.5]} 
                showOrbital={showOrbitals}
              />
              <ElectronCloud
                position={[0, 0, 0]}
                shape="lobe"
                radius={oxygenRadius * 0.8}
                color={ATOM_COLORS.oLone} 
                particleCount={1200}
                opacity={0.3}
                rotation={[-0.5, 0, 0.5]} 
                showOrbital={showOrbitals}
              />

             {/* 3. Valence Bonding Orbitals (sp3, 1 electron each initially) - YELLOW 
                 These point towards where the H atoms will eventually settle.
             */}
             <ElectronCloud
                position={[0, 0, 0]}
                shape="lobe"
                radius={oxygenRadius * 0.8}
                color={ATOM_COLORS.oBond} 
                particleCount={800}
                opacity={0.3}
                rotation={[0, 0, -angleRad + Math.PI]} // Facing H1 target
                showOrbital={showOrbitals}
              />
              <ElectronCloud
                position={[0, 0, 0]}
                shape="lobe"
                radius={oxygenRadius * 0.8}
                color={ATOM_COLORS.oBond} 
                particleCount={800}
                opacity={0.3}
                rotation={[0, 0, angleRad + Math.PI]} // Facing H2 target
                showOrbital={showOrbitals}
              />

              {/* Label */}
              <Text position={[0, 1.5, 0]} fontSize={0.4} color={ATOM_COLORS.oCore} anchorX="center" anchorY="middle">
                O
              </Text>
          </group>


          {/* --- HYDROGEN ATOM 1 (1s, 1 electron) - CYAN --- */}
          <group position={h1Pos}>
            <ElectronCloud
              radius={hydrogenRadius}
              color={ATOM_COLORS.h}
              particleCount={1000}
              opacity={0.5}
              showOrbital={showOrbitals}
            />
             <Text position={[0, 0.8, 0]} fontSize={0.3} color={ATOM_COLORS.h} anchorX="center" anchorY="middle">
                H
              </Text>
          </group>

          {/* --- HYDROGEN ATOM 2 (1s, 1 electron) - CYAN --- */}
          <group position={h2Pos}>
            <ElectronCloud
              radius={hydrogenRadius}
              color={ATOM_COLORS.h}
              particleCount={1000}
              opacity={0.5}
              showOrbital={showOrbitals}
            />
             <Text position={[0, 0.8, 0]} fontSize={0.3} color={ATOM_COLORS.h} anchorX="center" anchorY="middle">
                H
              </Text>
          </group>

          {/* --- BONDING REGIONS (Shared Electron Pairs) - GREEN --- */}
          {/* Represents the constructive interference of the wave functions (Cyan + Yellow => Green) */}
          {bondStrength > 0 && (
            <>
               {/* Bond 1 (Left) */}
               <group position={bond1Pos} rotation={[0, 0, -angleRad]}>
                  <ElectronCloud
                    radius={hydrogenRadius * 0.9}
                    color={ATOM_COLORS.bond}
                    particleCount={Math.floor(1200 * bondStrength)}
                    opacity={0.6 * bondStrength}
                    shape="lobe"
                    rotation={[0,0, Math.PI]}
                    showOrbital={showOrbitals}
                  />
               </group>

               {/* Bond 2 (Right) */}
               <group position={bond2Pos} rotation={[0, 0, angleRad]}>
                  <ElectronCloud
                    radius={hydrogenRadius * 0.9}
                    color={ATOM_COLORS.bond}
                    particleCount={Math.floor(1200 * bondStrength)}
                    opacity={0.6 * bondStrength}
                    shape="lobe"
                    rotation={[0,0, Math.PI]}
                    showOrbital={showOrbitals}
                  />
               </group>
            </>
          )}
        </Float>
      </group>

      <OrbitControls enablePan={false} minDistance={5} maxDistance={15} />
    </>
  );
};

export const Scene: React.FC<SceneProps> = ({ progress, showOrbitals }) => {
  return (
    <div className="w-full h-full absolute inset-0 z-0 bg-gradient-to-b from-slate-950 via-slate-900 to-black">
      <Canvas camera={{ position: [0, 0, 9], fov: 45 }} dpr={[1, 2]}>
        <SceneContent progress={progress} showOrbitals={showOrbitals} />
      </Canvas>
    </div>
  );
};
