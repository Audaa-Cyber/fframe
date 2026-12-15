import { useEffect, useRef } from 'react';
import * as THREE from 'three';

function makeMaterial(color, roughness = 0.72, metalness = 0.08) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

export default function ThreeStage({ progressRef }) {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#080a09');
    scene.fog = new THREE.FogExp2('#080a09', 0.055);

    const camera = new THREE.PerspectiveCamera(32, 9 / 16, 0.1, 80);
    camera.position.set(0, 1.55, 8.8);

    const renderer = new THREE.WebGLRenderer({
      alpha: false, antialias: false, powerPreference: 'low-power'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    host.appendChild(renderer.domElement);

    const statue = new THREE.Group();
    scene.add(statue);

    const stone = makeMaterial('#333735', 0.9);
    const darkStone = makeMaterial('#171b19', 0.88);
    const plinthMat = makeMaterial('#202522', 0.7, 0.16);

    // Stylized classical bust built from lightweight geometry.
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.72, 1.18, 5, 12), stone);
    torso.position.set(0, -0.5, 0);
    torso.scale.set(1.12, 1.0, 0.72);
    statue.add(torso);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.38, 0.58, 12), stone);
    neck.position.set(0, 0.52, 0);
    statue.add(neck);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.57, 20, 16), stone);
    head.position.set(0, 1.28, 0);
    head.scale.set(0.78, 1.18, 0.78);
    statue.add(head);

    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.59, 16, 12), darkStone);
    hair.position.set(0, 1.67, -0.04);
    hair.scale.set(0.84, 0.63, 0.84);
    statue.add(hair);

    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.83, 16, 12), darkStone);
    shoulder.position.set(0, -0.18, -0.12);
    shoulder.scale.set(1.28, 0.7, 0.82);
    statue.add(shoulder);

    const joint = (position, scale, material = stone) => {
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), material);
      mesh.position.set(...position);
      mesh.scale.set(...scale);
      statue.add(mesh);
      return mesh;
    };
    const limb = (from, to, radius, material = stone) => {
      const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
      const direction = new THREE.Vector3().subVectors(b, a);
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.78, radius, direction.length(), 12), material);
      mesh.position.copy(a).add(b).multiplyScalar(0.5);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
      statue.add(mesh);
      return mesh;
    };

    // Seated silhouette, folded robe and raised arm to echo the source sculpture.
    limb([-0.48, -0.82, 0.05], [-1.02, -1.18, 0.35], 0.34, darkStone);
    limb([0.35, -0.83, 0.02], [0.88, -1.2, 0.32], 0.34, darkStone);
    joint([-1.02, -1.18, 0.35], [0.38, 0.3, 0.42], darkStone);
    joint([0.88, -1.2, 0.32], [0.38, 0.3, 0.42], darkStone);

    // Arm lifted beside the head; the hand is a compact sculptural fist.
    limb([0.48, 0.05, 0.02], [0.86, 0.58, 0.12], 0.22, stone);
    joint([0.86, 0.58, 0.12], [0.24, 0.24, 0.22], stone);
    limb([0.86, 0.58, 0.12], [0.78, 1.18, 0.16], 0.19, stone);
    joint([0.78, 1.18, 0.16], [0.23, 0.27, 0.2], stone);
    joint([0.78, 1.42, 0.16], [0.2, 0.23, 0.18], stone);
    for (let i = 0; i < 3; i++) {
      joint([0.64 + i * 0.12, 1.53, 0.18], [0.055, 0.14, 0.06], stone);
    }

    // Draped robe folds add a readable classical-statue silhouette without a heavy mesh.
    for (let i = 0; i < 5; i++) {
      const fold = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.72, 3, 6), darkStone);
      fold.position.set(-0.38 + i * 0.19, -0.46, 0.48);
      fold.rotation.z = -0.28 + i * 0.09;
      fold.scale.set(1, 1, 0.35);
      statue.add(fold);
    }

    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.9, 0.34, 16), plinthMat);
    pedestal.position.y = -1.55;
    statue.add(pedestal);
    statue.position.set(-0.42, -0.18, 0);
    statue.rotation.y = -0.12;

    // Laptop prop: screen + keyboard deck.
    const laptop = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.09, 1.35), makeMaterial('#171d1a', 0.35, 0.7));
    body.position.y = -0.92;
    laptop.add(body);
    const screen = new THREE.Mesh(new THREE.BoxGeometry(2.02, 1.34, 0.075), makeMaterial('#111714', 0.38, 0.55));
    screen.position.set(0, -0.19, -0.67);
    laptop.add(screen);
    const display = new THREE.Mesh(new THREE.PlaneGeometry(1.86, 1.18), new THREE.MeshBasicMaterial({ color: '#17241c' }));
    display.position.set(0, -0.19, -0.625);
    laptop.add(display);
    const glow = new THREE.PointLight('#8bff9a', 1.6, 4);
    glow.position.set(0, 0, 0.1);
    laptop.add(glow);
    laptop.position.set(0.85, -1.35, 1.25);
    laptop.rotation.y = -0.18;
    laptop.scale.setScalar(0.88);
    scene.add(laptop);

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), makeMaterial('#090d0b', 0.95));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.78;
    scene.add(floor);

    scene.add(new THREE.AmbientLight('#aab5ac', 0.55));
    const key = new THREE.SpotLight('#e1e8e0', 48, 18, Math.PI / 5, 0.7, 1.5);
    key.position.set(-3, 5, 5);
    key.target = statue;
    scene.add(key);
    const rim = new THREE.PointLight('#65e887', 12, 9);
    rim.position.set(3, 1.5, -2);
    scene.add(rim);

    let raf = 0;
    let alive = true;
    const resize = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(host);

    const render = () => {
      if (!alive) return;
      const p = progressRef.current || 0;
      statue.rotation.y = -0.12 + Math.sin(p * Math.PI * 2) * 0.16;
      statue.position.y = -0.18 + Math.sin(p * Math.PI * 2.5) * 0.07;
      laptop.rotation.y = -0.18 + Math.sin(p * Math.PI) * 0.12;
      laptop.position.x = 0.85 - Math.max(0, Math.min(1, (p - 0.42) * 2)) * 0.45;
      camera.position.x = Math.sin(p * Math.PI * 2) * 0.28;
      camera.position.y = 1.55 + Math.sin(p * Math.PI) * 0.12;
      camera.lookAt(0, 0.05, 0);
      renderer.render(scene, camera);
      raf = requestAnimationFrame(render);
    };
    render();

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      observer.disconnect();
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
          materials.forEach((m) => m.dispose());
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [progressRef]);

  return <div className="three-stage" ref={hostRef} aria-hidden="true" />;
}