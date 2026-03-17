'use client';
import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function Particles() {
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
        color="#818CF8" 
        emissive="#4338CA"
        emissiveIntensity={0.5}
        roughness={0.2} 
        transmission={0.9} 
        thickness={1} 
      />
    </instancedMesh>
  );
}

export default function ParticlesBackground() {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden opacity-50 mix-blend-screen">
      <Canvas camera={{ position: [0, 0, 15], fov: 75 }} dpr={[1, 1.5]} performance={{ min: 0.5 }}>
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} color="#6366F1" />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#38BDF8" />
        <Particles />
      </Canvas>
    </div>
  );
}
