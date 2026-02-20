'use client';

import { useRef, useEffect } from 'react';
import * as THREE from 'three';

/**
 * Self-contained Three.js scene rendered into a canvas.
 * Features: animated floating orbs with bloom-style glow,
 * particle field, and subtle rotation driven by mouse position.
 */
export default function HeroScene() {
  const mountRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // ── Scene setup ──────────────────────────────────────
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      60,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    camera.position.z = 8;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // ── Orbs ─────────────────────────────────────────────
    const orbData: { mesh: THREE.Mesh; speed: number; offset: number; radius: number }[] = [];

    const createOrb = (
      radius: number,
      color: number,
      emissiveColor: number,
      pos: [number, number, number],
      speed: number,
      offset: number
    ) => {
      const geo = new THREE.SphereGeometry(radius, 64, 64);
      const mat = new THREE.MeshStandardMaterial({
        color,
        emissive: emissiveColor,
        emissiveIntensity: 0.6,
        metalness: 0.3,
        roughness: 0.4,
        transparent: true,
        opacity: 0.85
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(...pos);
      scene.add(mesh);
      orbData.push({ mesh, speed, offset, radius });

      // Glow ring around each orb
      const ringGeo = new THREE.TorusGeometry(radius * 1.4, radius * 0.08, 16, 64);
      const ringMat = new THREE.MeshBasicMaterial({
        color: emissiveColor,
        transparent: true,
        opacity: 0.3,
        side: THREE.DoubleSide
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.set(...pos);
      ring.rotation.x = Math.PI / 2;
      scene.add(ring);

      return { mesh, ring };
    };

    // Main accent orb
    createOrb(1.1, 0x14b8a6, 0x2dd4bf, [0, 0, 0], 0.4, 0);
    // Secondary orbs
    createOrb(0.55, 0x0d9488, 0x14b8a6, [-2.8, 1.2, -1], 0.6, Math.PI * 0.4);
    createOrb(0.4, 0x10b981, 0x34d399, [2.5, -0.8, -0.5], 0.5, Math.PI * 0.8);
    createOrb(0.3, 0x0f766e, 0x14b8a6, [1.2, 1.8, -2], 0.7, Math.PI * 1.2);
    createOrb(0.25, 0x2dd4bf, 0x5eead4, [-1.8, -1.5, -1.5], 0.8, Math.PI * 1.6);

    // ── Particle field ───────────────────────────────────
    const PARTICLE_COUNT = 200;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(PARTICLE_COUNT * 3);

    for (let i = 0; i < PARTICLE_COUNT * 3; i++) {
      positions[i] = (Math.random() - 0.5) * 14;
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const particleMat = new THREE.PointsMaterial({
      color: 0x14b8a6,
      size: 0.03,
      transparent: true,
      opacity: 0.5
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // ── Lighting ─────────────────────────────────────────
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
    scene.add(ambientLight);

    const pointLight1 = new THREE.PointLight(0x14b8a6, 1.5, 20);
    pointLight1.position.set(2, 3, 4);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0x10b981, 0.8, 15);
    pointLight2.position.set(-3, -2, 2);
    scene.add(pointLight2);

    // ── Mouse tracking ───────────────────────────────────
    const onMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      mouseRef.current.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      mouseRef.current.y = -((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    container.addEventListener('mousemove', onMouseMove);

    // ── Animation loop ───────────────────────────────────
    let animId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Orbit each orb
      orbData.forEach(({ mesh, speed, offset, radius }) => {
        const angle = t * speed + offset;
        const orbitRadius = 2.2 + radius * 0.8;
        mesh.position.x += Math.sin(angle) * 0.005 * orbitRadius;
        mesh.position.y += Math.cos(angle * 0.7) * 0.004 * orbitRadius;
        // Gentle float on Z
        mesh.position.z = Math.sin(angle * 0.5) * 0.6 - 1;
        // Self-rotation
        mesh.rotation.x += 0.003;
        mesh.rotation.y += 0.005;
      });

      // Particle drift
      particles.rotation.y = t * 0.04;
      particles.rotation.x = t * 0.02;

      // Mouse-driven scene tilt
      scene.rotation.y += (mouseRef.current.x * 0.15 - scene.rotation.y) * 0.03;
      scene.rotation.x += (mouseRef.current.y * 0.1 - scene.rotation.x) * 0.03;

      // Breathing light
      pointLight1.intensity = 1.2 + Math.sin(t * 1.5) * 0.4;

      renderer.render(scene, camera);
    };
    animate();

    // ── Resize ───────────────────────────────────────────
    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // ── Cleanup ──────────────────────────────────────────
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
      container.removeEventListener('mousemove', onMouseMove);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="absolute inset-0 w-full h-full"
      style={{ cursor: 'default' }}
    />
  );
}
