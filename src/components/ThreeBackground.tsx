import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function ThreeBackground() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'low-power'
      });
    } catch (error) {
      console.error('Unable to initialize the Three.js background.', error);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.z = 16;

    const composition = new THREE.Group();
    scene.add(composition);

    const globe = new THREE.Mesh(
      new THREE.IcosahedronGeometry(2.15, 2),
      new THREE.MeshBasicMaterial({
        color: 0x7c6cff,
        wireframe: true,
        transparent: true,
        opacity: 0.23
      })
    );
    composition.add(globe);

    const core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.7, 3),
      new THREE.MeshBasicMaterial({
        color: 0x18263f,
        transparent: true,
        opacity: 0.24
      })
    );
    composition.add(core);

    const rings = [
      { color: 0x76e4d1, radius: 2.8, x: 0.95, y: 0.2 },
      { color: 0x8c7dff, radius: 3.2, x: 0.3, y: 1.05 },
      { color: 0x5ca7ff, radius: 3.55, x: 1.2, y: 0.7 }
    ].map(({ color, radius, x, y }) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(radius, 0.008, 4, 180),
        new THREE.MeshBasicMaterial({
          color,
          transparent: true,
          opacity: 0.48
        })
      );
      ring.rotation.set(x, y, 0);
      composition.add(ring);
      return ring;
    });

    const starPositions = new Float32Array(900 * 3);
    for (let i = 0; i < starPositions.length; i += 3) {
      starPositions[i] = (Math.random() - 0.5) * 34;
      starPositions[i + 1] = (Math.random() - 0.5) * 20;
      starPositions[i + 2] = (Math.random() - 0.5) * 18 - 2;
    }

    const starGeometry = new THREE.BufferGeometry();
    starGeometry.setAttribute(
      'position',
      new THREE.BufferAttribute(starPositions, 3)
    );
    const stars = new THREE.Points(
      starGeometry,
      new THREE.PointsMaterial({
        color: 0xb7c9ff,
        size: 0.025,
        transparent: true,
        opacity: 0.62,
        sizeAttenuation: true
      })
    );
    scene.add(stars);

    const resize = () => {
      const { width, height } = container.getBoundingClientRect();
      if (!width || !height) return;

      camera.aspect = width / height;
      camera.position.z = width < 700 ? 20 : 16;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      composition.position.set(width < 700 ? 0 : 4.7, width < 700 ? -1.7 : 0.25, 0);
      renderer.render(scene, camera);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(container);
    resize();

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frameId = 0;
    let elapsed = 0;
    let previousTime = 0;
    let pointerTiltX = 0;
    let pointerTiltY = 0;

    const handlePointerMove = (event: PointerEvent) => {
      pointerTiltY = (event.clientX / window.innerWidth - 0.5) * 0.12;
      pointerTiltX = (event.clientY / window.innerHeight - 0.5) * 0.08;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const renderFrame = (time: number) => {
      if (reducedMotion.matches) return;

      frameId = window.requestAnimationFrame(renderFrame);
      elapsed += Math.min(time - previousTime, 40);
      previousTime = time;
      composition.rotation.y +=
        (elapsed * 0.00006 + pointerTiltY - composition.rotation.y) * 0.025;
      composition.rotation.x +=
        (Math.sin(elapsed * 0.00012) * 0.07 + pointerTiltX - composition.rotation.x) *
        0.025;
      stars.rotation.y = elapsed * 0.000008;
      rings[0].rotation.z = elapsed * 0.000025;
      rings[1].rotation.x = 0.3 + elapsed * 0.000018;
      renderer.render(scene, camera);
    };

    frameId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      observer.disconnect();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material)
            ? object.material
            : [object.material];
          materials.forEach((material) => material.dispose());
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="three-background pointer-events-none fixed inset-0 z-0"
    />
  );
}
