import { useEffect, useRef } from "react";

/**
 * Restrained 3D motif: a slowly rotating gold crest/trophy form over a low-density
 * particle field. Loaded client-side only and paused when off-screen or when the
 * visitor prefers reduced motion.
 */
export default function CrestScene() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const THREE = await import("three");
      if (disposed || !mount) return;

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const width = mount.clientWidth;
      const height = mount.clientHeight;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
      camera.position.set(0, 0.2, 6.2);

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height);
      mount.appendChild(renderer.domElement);

      const gold = new THREE.Color("#d8a441");
      const navy = new THREE.Color("#1b2545");

      // Crest: a faceted shield-like form built from an extruded octahedron core.
      const crestGroup = new THREE.Group();

      const core = new THREE.Mesh(
        new THREE.OctahedronGeometry(1.35, 0),
        new THREE.MeshStandardMaterial({
          color: gold,
          metalness: 0.95,
          roughness: 0.22,
          flatShading: true,
        }),
      );
      crestGroup.add(core);

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(2.05, 0.045, 12, 120),
        new THREE.MeshStandardMaterial({ color: gold, metalness: 0.9, roughness: 0.3 }),
      );
      ring.rotation.x = Math.PI / 2.6;
      crestGroup.add(ring);

      const innerRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.75, 0.02, 10, 100),
        new THREE.MeshStandardMaterial({ color: gold, metalness: 0.8, roughness: 0.4 }),
      );
      innerRing.rotation.x = Math.PI / 2.6;
      innerRing.rotation.y = 0.4;
      crestGroup.add(innerRing);

      const plinth = new THREE.Mesh(
        new THREE.CylinderGeometry(0.85, 1.1, 0.28, 6),
        new THREE.MeshStandardMaterial({ color: navy, metalness: 0.5, roughness: 0.6 }),
      );
      plinth.position.y = -1.85;
      crestGroup.add(plinth);

      scene.add(crestGroup);

      // Sparse particle atmosphere.
      const count = 320;
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i += 1) {
        positions[i * 3] = (Math.random() - 0.5) * 16;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 8 - 2;
      }
      const particleGeo = new THREE.BufferGeometry();
      particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const particles = new THREE.Points(
        particleGeo,
        new THREE.PointsMaterial({ color: gold, size: 0.035, transparent: true, opacity: 0.55 }),
      );
      scene.add(particles);

      scene.add(new THREE.AmbientLight(0xffffff, 0.55));
      const key = new THREE.DirectionalLight(0xffe6b0, 2.1);
      key.position.set(4, 5, 5);
      scene.add(key);
      const rim = new THREE.DirectionalLight(0x6d8dff, 1.2);
      rim.position.set(-5, -2, -3);
      scene.add(rim);

      let pointerX = 0;
      let pointerY = 0;
      const onPointerMove = (event: PointerEvent) => {
        const rect = mount.getBoundingClientRect();
        pointerX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
        pointerY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      };
      mount.addEventListener("pointermove", onPointerMove);

      let visible = true;
      const observer = new IntersectionObserver(
        ([entry]) => {
          visible = entry.isIntersecting;
        },
        { threshold: 0 },
      );
      observer.observe(mount);

      const onResize = () => {
        if (!mount.clientWidth) return;
        camera.aspect = mount.clientWidth / mount.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(mount.clientWidth, mount.clientHeight);
      };
      window.addEventListener("resize", onResize);

      let frame = 0;
      const clock = new THREE.Clock();
      const render = () => {
        frame = requestAnimationFrame(render);
        if (!visible) return;
        const t = clock.getElapsedTime();
        if (!reduced) {
          crestGroup.rotation.y = t * 0.28 + pointerX * 0.25;
          crestGroup.rotation.x = Math.sin(t * 0.35) * 0.08 + pointerY * 0.12;
          crestGroup.position.y = Math.sin(t * 0.6) * 0.08;
          ring.rotation.z = t * 0.15;
          innerRing.rotation.z = -t * 0.22;
          particles.rotation.y = t * 0.03;
        }
        renderer.render(scene, camera);
      };
      render();

      cleanup = () => {
        cancelAnimationFrame(frame);
        observer.disconnect();
        window.removeEventListener("resize", onResize);
        mount.removeEventListener("pointermove", onPointerMove);
        renderer.dispose();
        scene.traverse((obj) => {
          const mesh = obj as { geometry?: { dispose(): void }; material?: { dispose(): void } };
          mesh.geometry?.dispose();
          mesh.material?.dispose();
        });
        if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
      };
    })();

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return <div ref={mountRef} className="h-full w-full" aria-hidden="true" />;
}
