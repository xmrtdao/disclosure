import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { BLOCKS, FRAGMENTS, PILLARS, TERMINALS } from "@/game/level";
import { sim } from "@/game/sim";

const _desired = new THREE.Vector3();
const _focus = new THREE.Vector3();

function makeEarthTexture() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const g = c.getContext("2d");
  if (!g) return new THREE.CanvasTexture(c);
  const ocean = g.createLinearGradient(0, 0, 0, 512);
  ocean.addColorStop(0, "#e7eef2");
  ocean.addColorStop(0.12, "#1d6f99");
  ocean.addColorStop(0.45, "#0c4e78");
  ocean.addColorStop(0.72, "#166892");
  ocean.addColorStop(1, "#e4eef3");
  g.fillStyle = ocean;
  g.fillRect(0, 0, 1024, 512);
  g.fillStyle = "#6d8f52";
  const blob = (pts: [number, number][]) => {
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.fill();
  };
  blob([
    [430, 150],
    [470, 120],
    [530, 118],
    [575, 145],
    [560, 190],
    [500, 210],
    [450, 188],
  ]);
  blob([
    [455, 230],
    [520, 214],
    [575, 250],
    [590, 340],
    [540, 410],
    [470, 390],
    [445, 300],
  ]);
  g.fillStyle = "#c2a15a";
  blob([
    [500, 248],
    [545, 255],
    [530, 285],
    [490, 275],
  ]);
  g.fillStyle = "#7d9a58";
  blob([
    [590, 140],
    [700, 120],
    [820, 150],
    [860, 210],
    [760, 240],
    [640, 220],
    [590, 180],
  ]);
  blob([
    [250, 150],
    [340, 130],
    [380, 190],
    [330, 250],
    [250, 230],
  ]);
  blob([
    [230, 270],
    [310, 280],
    [300, 390],
    [240, 370],
  ]);
  g.fillStyle = "#d7e4ea";
  g.fillRect(0, 0, 1024, 28);
  g.fillRect(0, 484, 1024, 28);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeDeckTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const g = c.getContext("2d");
  const tex = new THREE.CanvasTexture(c);
  if (!g) return tex;
  g.fillStyle = "#1a242b";
  g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "#2a3a42";
  g.lineWidth = 2;
  for (let i = 0; i <= 512; i += 32) {
    g.beginPath();
    g.moveTo(i, 0);
    g.lineTo(i, 512);
    g.stroke();
    g.beginPath();
    g.moveTo(0, i);
    g.lineTo(512, i);
    g.stroke();
  }
  g.strokeStyle = "#3d555c";
  g.lineWidth = 6;
  g.strokeRect(18, 18, 476, 476);
  g.strokeStyle = "#e0a44a";
  g.globalAlpha = 0.85;
  g.lineWidth = 4;
  g.beginPath();
  g.arc(256, 300, 78, 0, Math.PI * 2);
  g.stroke();
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function Earth() {
  const tex = useMemo(() => makeEarthTexture(), []);
  const ref = useRef<THREE.Group>(null);
  useEffect(() => () => tex.dispose(), [tex]);
  useFrame((_, dt) => {
    if (ref.current && !sim.reduceShake) ref.current.rotation.y += dt * 0.012;
  });
  return (
    <group ref={ref} position={[0, -8, -86]} rotation={[0, -Math.PI / 2, 0]}>
      <mesh>
        <sphereGeometry args={[28, 48, 32]} />
        <meshBasicMaterial map={tex} />
      </mesh>
      <mesh>
        <sphereGeometry args={[29.1, 32, 24]} />
        <meshBasicMaterial color="#9fd4ff" transparent opacity={0.14} />
      </mesh>
    </group>
  );
}

function Stars() {
  const geo = useMemo(() => {
    const pos = new Float32Array(700 * 3);
    for (let i = 0; i < 700; i += 1) {
      const r = 90 + Math.random() * 150;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.cos(phi) * 0.7 + 10;
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) - 30;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);
  useEffect(() => () => geo.dispose(), [geo]);
  return (
    <points geometry={geo}>
      <pointsMaterial color="#d5e6ef" size={0.55} sizeAttenuation />
    </points>
  );
}

function Tentacles() {
  const geos = useMemo(() => {
    const specs: [number, number, number][][] = [
      [
        [-9, 1.2, -16],
        [-14, 0.2, -26],
        [-8, -2, -38],
        [-2, -4, -48],
      ],
      [
        [9, 1.6, -16],
        [15, 0.4, -28],
        [7, -2.5, -40],
        [1, -5, -50],
      ],
      [
        [-3, 5.2, -15],
        [-8, 3, -30],
        [-2, 0.5, -44],
      ],
      [
        [4, 5, -15],
        [9, 2.4, -32],
        [2, -0.4, -46],
      ],
      [
        [0, -0.4, -16],
        [3, -2.5, -30],
        [-4, -5, -44],
      ],
    ];
    return specs.map(
      (pts, i) =>
        new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))),
          24,
          0.38 + (i % 2) * 0.12,
          5,
          false,
        ),
    );
  }, []);
  useEffect(() => () => geos.forEach((g) => g.dispose()), [geos]);
  return (
    <group>
      {geos.map((g, i) => (
        <mesh key={i} geometry={g}>
          <meshStandardMaterial color="#0c1216" metalness={0.4} roughness={0.55} />
        </mesh>
      ))}
    </group>
  );
}

function Deck() {
  const floorMap = useMemo(() => makeDeckTexture(), []);
  useEffect(() => () => floorMap.dispose(), [floorMap]);
  return (
    <group>
      <mesh position={[0, -0.35, 1.6]} receiveShadow>
        <boxGeometry args={[34.4, 0.7, 29.6]} />
        <meshStandardMaterial map={floorMap} color="#243038" metalness={0.25} roughness={0.78} />
      </mesh>
      {[-16.65, 16.65].map((x) => (
        <mesh key={x} position={[x, 4, 1.8]}>
          <boxGeometry args={[0.9, 8, 27.6]} />
          <meshStandardMaterial color="#12181e" metalness={0.45} roughness={0.52} />
        </mesh>
      ))}
      <mesh position={[0, 4, 15.65]}>
        <boxGeometry args={[33.3, 8, 0.9]} />
        <meshStandardMaterial color="#12181e" metalness={0.45} roughness={0.52} />
      </mesh>
      <mesh position={[0, 5.6, -12.15]}>
        <boxGeometry args={[32.4, 7.2, 0.45]} />
        <meshStandardMaterial color="#070b0e" metalness={0.2} roughness={0.7} />
      </mesh>
      <mesh position={[0, 5.6, -11.85]}>
        <planeGeometry args={[28.6, 6.2]} />
        <meshBasicMaterial color="#07141c" transparent opacity={0.18} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.45, -11.7]}>
        <boxGeometry args={[32, 0.9, 0.7]} />
        <meshStandardMaterial color="#0c1216" metalness={0.4} roughness={0.5} />
      </mesh>
      {Array.from({ length: 6 }, (_, i) => (
        <mesh key={i} position={[0, 7.6, -4 + i * 2.6]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.52, 1]}>
          <torusGeometry args={[15.6, 0.16, 6, 28, Math.PI * 0.9]} />
          <meshStandardMaterial color="#161d23" metalness={0.5} roughness={0.46} />
        </mesh>
      ))}
      {BLOCKS.map((b, i) => {
        const w = b.maxX - b.minX;
        const d = b.maxZ - b.minZ;
        const x = (b.minX + b.maxX) / 2;
        const z = (b.minZ + b.maxZ) / 2;
        return (
          <group key={i} position={[x, 0, z]}>
            <mesh position={[0, 0.55, 0]}>
              <boxGeometry args={[w, 1.1, d]} />
              <meshStandardMaterial color="#1c262d" metalness={0.48} roughness={0.42} />
            </mesh>
            <mesh position={[0, 1.12, 0]}>
              <boxGeometry args={[w * 0.72, 0.05, d * 0.55]} />
              <meshStandardMaterial color="#5de8f5" emissive="#1a8d96" emissiveIntensity={0.85} />
            </mesh>
          </group>
        );
      })}
      {PILLARS.map((p, i) => (
        <group key={i} position={[p.x, 0, p.z]}>
          <mesh position={[0, 1.7, 0]}>
            <cylinderGeometry args={[p.r, p.r + 0.15, 3.4, 12]} />
            <meshStandardMaterial color="#10161b" metalness={0.55} roughness={0.4} />
          </mesh>
          <mesh position={[0, 3.5, 0]}>
            <sphereGeometry args={[0.34, 12, 10]} />
            <meshStandardMaterial color="#e0a44a" emissive="#e0a44a" emissiveIntensity={0.7} />
          </mesh>
        </group>
      ))}
      {TERMINALS.map((term) => (
        <group key={term.id} position={[term.x, 0, term.z]}>
          <mesh position={[0, 0.7, 0]}>
            <boxGeometry args={[0.55, 1.4, 0.4]} />
            <meshStandardMaterial color="#202a31" metalness={0.5} roughness={0.4} />
          </mesh>
          <mesh position={[0, 1.15, 0.21]}>
            <planeGeometry args={[0.36, 0.28]} />
            <meshBasicMaterial color="#5de8f5" />
          </mesh>
        </group>
      ))}
      {[-12, -4, 4, 12].map((x) => (
        <mesh key={x} position={[x, 0.04, -8]}>
          <boxGeometry args={[0.08, 0.04, 6]} />
          <meshBasicMaterial color="#e0a44a" />
        </mesh>
      ))}
    </group>
  );
}

function Actors() {
  const camera = useThree((s) => s.camera);
  const player = useRef<THREE.Group>(null);
  const frags = useRef<(THREE.Group | null)[]>([]);
  const drones = useRef<(THREE.Group | null)[]>([]);
  const ring = useRef<THREE.Mesh>(null);
  const points = useRef<THREE.Points>(null);
  const shake = useRef(0);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(160 * 3), 3));
    g.setDrawRange(0, 0);
    return g;
  }, []);
  useEffect(() => () => geo.dispose(), [geo]);

  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05);
    sim.step(dt);
    if (player.current) {
      player.current.position.set(sim.x, sim.y, sim.z);
      player.current.rotation.y = sim.facing + Math.PI;
      const moving = Math.hypot(sim.velX, sim.velZ) > 0.8 && sim.grounded;
      const swing = moving && !sim.reduceShake ? Math.sin(sim.stride * 9) * 0.7 : 0;
      const left = player.current.getObjectByName("legL");
      const right = player.current.getObjectByName("legR");
      if (left) left.rotation.x = swing;
      if (right) right.rotation.x = -swing;
    }
    FRAGMENTS.forEach((f, i) => {
      const node = frags.current[i];
      if (!node) return;
      node.visible = !sim.found.has(f.id);
      node.position.set(f.x, 1.2 + Math.sin(sim.clock * 2.1 + i) * 0.1, f.z);
      node.rotation.y = sim.clock * 0.9 + i;
    });
    sim.drones.forEach((d, i) => {
      const node = drones.current[i];
      if (!node) return;
      node.position.set(d.x, 1.2 + Math.sin(sim.clock * 3 + i) * 0.1, d.z);
      node.rotation.y += dt * 2.2;
    });
    if (ring.current) {
      const show = sim.scanAge < 0.75 && (sim.mode === "playing" || sim.mode === "ending");
      ring.current.visible = show;
      const s = 0.3 + sim.scanAge * 16;
      ring.current.scale.set(s, s, s);
      ring.current.position.set(sim.x, 0.08, sim.z);
      const mat = ring.current.material as THREE.MeshBasicMaterial;
      mat.opacity = show ? (1 - sim.scanAge / 0.75) * 0.55 : 0;
    }
    const attr = points.current?.geometry.getAttribute("position") as THREE.BufferAttribute | undefined;
    if (attr) {
      const arr = attr.array as Float32Array;
      let i = 0;
      for (const p of sim.particles) {
        if (i >= arr.length - 3) break;
        arr[i++] = p.x;
        arr[i++] = p.y;
        arr[i++] = p.z;
      }
      attr.needsUpdate = true;
      points.current?.geometry.setDrawRange(0, i / 3);
    }

    const title = sim.mode === "title";
    const dist = title ? 16.5 : sim.mode === "ending" || sim.mode === "ended" ? 8.4 : 6.35;
    const pitch = title ? 0.58 : sim.camPitch;
    const yaw = sim.camYaw;
    const fx = -Math.sin(yaw);
    const fz = -Math.cos(yaw);
    const focusX = title ? 0 : sim.x;
    const focusY = title ? 2 : sim.y + 1.35;
    const focusZ = title ? -1.5 : sim.z;
    const horiz = Math.cos(pitch) * dist;
    const vert = Math.sin(pitch) * dist;
    _desired.set(focusX - fx * horiz, focusY + vert * 0.85, focusZ - fz * horiz);
    if (!title) {
      _desired.x = THREE.MathUtils.clamp(_desired.x, -15.2, 15.2);
      _desired.z = THREE.MathUtils.clamp(_desired.z, -10.6, 14.4);
    }
    if (!sim.reduceShake && sim.flash > 0.04) shake.current = Math.max(shake.current, sim.flash);
    shake.current = Math.max(0, shake.current - dt * 1.7);
    if (shake.current > 0 && !sim.reduceShake) {
      _desired.x += (Math.random() - 0.5) * shake.current * 0.4;
      _desired.y += (Math.random() - 0.5) * shake.current * 0.22;
    }
    if (!sim.reduceShake && sim.grounded && Math.hypot(sim.velX, sim.velZ) > 1) {
      _desired.y += Math.sin(sim.stride * 10) * 0.03;
    }
    camera.position.lerp(_desired, 1 - Math.exp(-7.5 * dt));
    _focus.set(focusX, focusY, focusZ);
    camera.lookAt(_focus);
  });

  return (
    <group>
      <group ref={player}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
          <circleGeometry args={[0.42, 16]} />
          <meshBasicMaterial color="#05080a" transparent opacity={0.4} />
        </mesh>
        <mesh position={[0, 0.95, 0]}>
          <capsuleGeometry args={[0.28, 0.62, 4, 8]} />
          <meshStandardMaterial color="#1c2830" metalness={0.45} roughness={0.4} />
        </mesh>
        <mesh position={[0, 1.05, 0.22]}>
          <boxGeometry args={[0.5, 0.08, 0.08]} />
          <meshStandardMaterial color="#e0a44a" emissive="#e0a44a" emissiveIntensity={0.45} />
        </mesh>
        <mesh position={[0, 1.58, 0]}>
          <sphereGeometry args={[0.26, 16, 12]} />
          <meshStandardMaterial color="#24313a" metalness={0.55} roughness={0.32} />
        </mesh>
        <mesh position={[0, 1.6, 0.2]}>
          <boxGeometry args={[0.3, 0.1, 0.06]} />
          <meshStandardMaterial color="#5de8f5" emissive="#5de8f5" emissiveIntensity={0.9} />
        </mesh>
        <group name="legL" position={[-0.12, 0.52, 0]}>
          <mesh position={[0, -0.26, 0]}>
            <capsuleGeometry args={[0.08, 0.28, 3, 6]} />
            <meshStandardMaterial color="#141b20" roughness={0.6} />
          </mesh>
        </group>
        <group name="legR" position={[0.12, 0.52, 0]}>
          <mesh position={[0, -0.26, 0]}>
            <capsuleGeometry args={[0.08, 0.28, 3, 6]} />
            <meshStandardMaterial color="#141b20" roughness={0.6} />
          </mesh>
        </group>
      </group>
      {FRAGMENTS.map((f, i) => (
        <group key={f.id} ref={(n: THREE.Group | null) => (frags.current[i] = n)} position={[f.x, 1.2, f.z]}>
          <mesh>
            <icosahedronGeometry args={[0.28, 0]} />
            <meshStandardMaterial color="#bff7fb" emissive="#5de8f5" emissiveIntensity={1.4} roughness={0.25} />
          </mesh>
          <pointLight color="#5de8f5" intensity={3} distance={6} />
        </group>
      ))}
      {sim.drones.map((d, i) => (
        <group key={i} ref={(n: THREE.Group | null) => (drones.current[i] = n)} position={[d.x, 1.2, d.z]}>
          <mesh>
            <sphereGeometry args={[0.36, 14, 12]} />
            <meshStandardMaterial color="#1a120c" emissive="#e0a44a" emissiveIntensity={0.28} roughness={0.4} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.52, 0.035, 6, 18]} />
            <meshStandardMaterial color="#e0a44a" emissive="#e0a44a" emissiveIntensity={0.95} />
          </mesh>
        </group>
      ))}
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
        <ringGeometry args={[0.82, 1, 40]} />
        <meshBasicMaterial color="#5de8f5" transparent opacity={0.4} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <points ref={points} geometry={geo}>
        <pointsMaterial color="#5de8f5" size={0.12} transparent opacity={0.9} depthWrite={false} sizeAttenuation />
      </points>
    </group>
  );
}

export function World() {
  return (
    <>
      <color attach="background" args={["#030810"]} />
      <fog attach="fog" args={["#07111a", 70, 220]} />
      <hemisphereLight args={["#c5dbe3", "#0b1014", 0.55]} />
      <ambientLight intensity={0.22} color="#8ea8b3" />
      <directionalLight position={[-14, 22, 12]} intensity={1.25} color="#e4eef3" />
      <pointLight position={[0, 5, -8]} intensity={14} color="#5de8f5" distance={26} />
      <pointLight position={[0, 4, 8]} intensity={6} color="#e0a44a" distance={18} />
      <Stars />
      <Earth />
      <Tentacles />
      <Deck />
      <Actors />
    </>
  );
}
