'use client';
import { useEffect, useRef } from 'react';

export default function AIOrb({ size = 120, active = false }) {
  const mountRef = useRef(null);

  useEffect(() => {
    let animationId;
    let renderer, scene, camera, mesh, clock;

    async function init() {
      const THREE = (await import('three')).default || await import('three');

      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
      camera.position.z = 3;

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setSize(size, size);
      renderer.setPixelRatio(window.devicePixelRatio);
      renderer.setClearColor(0x000000, 0);
      if (mountRef.current) mountRef.current.appendChild(renderer.domElement);

      const geometry = new THREE.IcosahedronGeometry(1, 4);
      const material = new THREE.MeshStandardMaterial({
        color: 0x6366f1,
        emissive: 0x4f46e5,
        emissiveIntensity: active ? 0.9 : 0.5,
        roughness: 0.15,
        metalness: 0.85,
        wireframe: false,
      });
      mesh = new THREE.Mesh(geometry, material);
      scene.add(mesh);

      const light1 = new THREE.PointLight(0x818cf8, 3, 10);
      light1.position.set(2, 2, 2);
      scene.add(light1);
      const light2 = new THREE.PointLight(0xa855f7, 2, 10);
      light2.position.set(-2, -1, 1);
      scene.add(light2);
      scene.add(new THREE.AmbientLight(0xffffff, 0.3));

      clock = new THREE.Clock();

      function animate() {
        animationId = requestAnimationFrame(animate);
        const t = clock.getElapsedTime();
        mesh.rotation.y = t * 0.4;
        mesh.rotation.x = Math.sin(t * 0.3) * 0.2;
        const pulse = 1 + Math.sin(t * (active ? 3 : 1.5)) * 0.06;
        mesh.scale.setScalar(pulse);
        material.emissiveIntensity = active
          ? 0.7 + Math.sin(t * 4) * 0.3
          : 0.4 + Math.sin(t * 1.5) * 0.1;
        renderer.render(scene, camera);
      }
      animate();
    }

    init();
    return () => {
      cancelAnimationFrame(animationId);
      if (renderer) renderer.dispose();
      if (mountRef.current && renderer?.domElement) {
        try { mountRef.current.removeChild(renderer.domElement); } catch (_) {}
      }
    };
  }, [size, active]);

  return (
    <div
      ref={mountRef}
      style={{ width: size, height: size, filter: active ? 'drop-shadow(0 0 18px #818cf8)' : 'drop-shadow(0 0 8px #6366f1)' }}
    />
  );
}
