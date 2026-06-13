'use client';
import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useTheme } from '@/context/ThemeContext';

/* eslint-disable react-hooks/purity, react-hooks/immutability */

function Particles() {
  const { theme } = useTheme();
  const count = 40; // Reduced from 60 for better performance
  const mesh = useRef(null);
  
  const dummy = useMemo(() => new THREE.Object3D(), []);
  
  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < count; i++) {
      const t = Math.random() * 100;
      const factor = 20 + Math.random() * 100;
      const speed = 0.005 + Math.random() / 300; // Slowed down slightly
      const xFactor = -50 + Math.random() * 100;
      const yFactor = -50 + Math.random() * 100;
      const zFactor = -50 + Math.random() * 100;
      temp.push({ t, factor, speed, xFactor, yFactor, zFactor, mx: 0, my: 0 });
    }
    return temp;
  }, [count]);

  useFrame(() => {
    if (!mesh.current) return;
    
    // We update instanced matrix every frame, but perform slightly less math
    for (let i = 0; i < count; i++) {
      const particle = particles[i];
      particle.t += particle.speed / 2;
      const t = particle.t;
      
      const factor = particle.factor;
      
      const a = Math.cos(t) + Math.sin(t) / 10;
      const b = Math.sin(t) + Math.cos(t * 2) / 10;
      const s = Math.cos(t);
      
      dummy.position.set(
        (particle.mx / 10) * a + particle.xFactor + Math.cos((t / 10) * factor) + (Math.sin(t) * factor) / 10,
        (particle.my / 10) * b + particle.yFactor + Math.sin((t / 10) * factor) + (Math.cos(t * 2) * factor) / 10,
        (particle.my / 10) * b + particle.zFactor + Math.cos((t / 10) * factor) + (Math.sin(t * 3) * factor) / 10
      );
      
      dummy.scale.set(s, s, s);
      dummy.rotation.set(s * 5, s * 5, s * 5);
      dummy.updateMatrix();
      
      mesh.current.setMatrixAt(i, dummy.matrix);
    }
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[null, null, count]}>
      <dodecahedronGeometry args={[0.2, 0]} />
      <meshPhysicalMaterial 
        color={theme === 'dark' ? "#818CF8" : "#4F46E5"} 
        emissive={theme === 'dark' ? "#4338CA" : "#818CF8"}
        emissiveIntensity={0.5}
        roughness={0.2} 
        transmission={0.9} 
        thickness={1} 
      />
    </instancedMesh>
  );
}

export default function ParticlesBackground() {
  const { theme } = useTheme();
  return (
    <div className={`fixed inset-0 z-0 pointer-events-none overflow-hidden transition-opacity duration-1000 ${theme === 'dark' ? 'opacity-50 mix-blend-screen' : 'opacity-20 mix-blend-multiply'}`}>
      <Canvas camera={{ position: [0, 0, 15], fov: 75 }} dpr={[1, 1.5]} performance={{ min: 0.5 }}>
        <ambientLight intensity={theme === 'dark' ? 0.5 : 1} />
        <pointLight position={[10, 10, 10]} intensity={1} color={theme === 'dark' ? "#6366F1" : "#4F46E5"} />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color={theme === 'dark' ? "#38BDF8" : "#818CF8"} />
        <Particles />
      </Canvas>
    </div>
  );
}
