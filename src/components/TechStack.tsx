import * as THREE from "three";
import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";

/**
 * Skill Globe — your stack as a rotating 3D constellation.
 * Chips sit on a sphere, linked by fine lines. Front chips grow and glow, back chips fade,
 * so it reads as real depth. Pointer position tilts the globe; it auto-spins when idle.
 */

type Skill = { label: string; group: "ml" | "data" | "web" };

const SKILLS: Skill[] = [
  { label: "Python", group: "ml" }, { label: "PyTorch", group: "ml" },
  { label: "scikit-learn", group: "ml" }, { label: "XGBoost", group: "ml" },
  { label: "OpenCV", group: "ml" }, { label: "YOLO", group: "ml" },
  { label: "MediaPipe", group: "ml" }, { label: "LangChain", group: "ml" },
  { label: "SHAP", group: "ml" }, { label: "Hawkes models", group: "ml" },
  { label: "Pandas", group: "data" }, { label: "Spark", group: "data" },
  { label: "Kafka", group: "data" }, { label: "SQL", group: "data" },
  { label: "Cassandra", group: "data" }, { label: "Streamlit", group: "data" },
  { label: "React", group: "web" }, { label: "TypeScript", group: "web" },
  { label: "Node.js", group: "web" }, { label: "Flask", group: "web" },
  { label: "Astro", group: "web" }, { label: "Three.js", group: "web" },
  { label: "n8n", group: "web" }, { label: "Git", group: "web" },
];

const COLORS = { ml: "#d7ff3f", data: "#ff5ea8", web: "#7967ff" } as const;

function chipTexture(label: string, color: string) {
  const w = 320, h = 104, c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d")!;
  const r = 52;
  g.beginPath();
  g.roundRect(4, 4, w - 8, h - 8, r);
  g.fillStyle = "rgba(14,15,16,0.88)"; g.fill();
  g.lineWidth = 3; g.strokeStyle = color; g.globalAlpha = 0.85; g.stroke(); g.globalAlpha = 1;
  g.beginPath(); g.arc(42, h / 2, 9, 0, Math.PI * 2); g.fillStyle = color; g.fill();
  g.fillStyle = "#f4f6fa";
  g.font = "600 38px Geist, 'Segoe UI', system-ui, sans-serif";
  g.textBaseline = "middle"; g.textAlign = "left";
  g.fillText(label, 66, h / 2 + 2, w - 90);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

const R = 5.4;

function Globe({ active, mobile }: { active: boolean; mobile: boolean }) {
  const group = useRef<THREE.Group>(null);
  const sprites = useRef<THREE.Sprite[]>([]);
  const pts = useMemo(() => {
    const n = SKILLS.length, golden = Math.PI * (3 - Math.sqrt(5));
    return SKILLS.map((_, i) => {
      const y = 1 - (i / (n - 1)) * 2, rad = Math.sqrt(1 - y * y), th = golden * i;
      return new THREE.Vector3(Math.cos(th) * rad, y, Math.sin(th) * rad).multiplyScalar(R);
    });
  }, []);
  const textures = useMemo(() => SKILLS.map((s) => chipTexture(s.label, COLORS[s.group])), []);
  useEffect(() => () => textures.forEach((t) => t.dispose()), [textures]);

  const lines = useMemo(() => {
    const v: number[] = [];
    pts.forEach((a, i) => pts.forEach((b, j) => {
      if (j > i && a.distanceTo(b) < R * 0.86) v.push(a.x, a.y, a.z, b.x, b.y, b.z);
    }));
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
    return g;
  }, [pts]);

  const dust = useMemo(() => {
    const n = mobile ? 250 : 700, p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const v = new THREE.Vector3().randomDirection().multiplyScalar(R * (0.55 + Math.random() * 0.9));
      p.set([v.x, v.y, v.z], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    return g;
  }, [mobile]);

  const tilt = useRef({ x: 0, y: 0 });
  const tmp = useMemo(() => new THREE.Vector3(), []);

  useFrame((st, dt) => {
    if (!active) return;
    const g = group.current!;
    const hasPointer = st.pointer.x !== 0 || st.pointer.y !== 0;
    tilt.current.x += ((hasPointer ? -st.pointer.y * 0.45 : 0.18) - tilt.current.x) * Math.min(1, dt * 2);
    tilt.current.y += ((hasPointer ? st.pointer.x * 0.9 : 0) - tilt.current.y) * Math.min(1, dt * 2);
    g.rotation.y += dt * (0.22 + Math.abs(tilt.current.y) * 0.25);
    g.rotation.x = tilt.current.x;
    g.rotation.z = Math.sin(st.clock.elapsedTime * 0.3) * 0.05;
    // depth cue: front chips bigger & brighter
    sprites.current.forEach((s) => {
      s.getWorldPosition(tmp);
      const k = THREE.MathUtils.clamp((tmp.z + R) / (2 * R), 0, 1); // 0 back → 1 front
      const sc = 0.62 + k * 0.78;
      s.scale.set(sc * 2.5, sc * 0.81, 1);
      (s.material as THREE.SpriteMaterial).opacity = 0.22 + k * 0.78;
      s.renderOrder = Math.round(k * 100);
    });
  });

  return (
    <group ref={group}>
      <lineSegments geometry={lines}>
        <lineBasicMaterial color="#9aa7ff" transparent opacity={0.14} depthWrite={false} />
      </lineSegments>
      <points geometry={dust}>
        <pointsMaterial color="#d7ff3f" size={0.035} transparent opacity={0.45} depthWrite={false}
          blending={THREE.AdditiveBlending} sizeAttenuation />
      </points>
      <mesh>
        <icosahedronGeometry args={[R * 0.98, 2]} />
        <meshBasicMaterial color="#7967ff" wireframe transparent opacity={0.05} depthWrite={false} />
      </mesh>
      {pts.map((p, i) => (
        <sprite key={SKILLS[i].label} position={p}
          ref={(el) => { if (el) sprites.current[i] = el; }}>
          <spriteMaterial map={textures[i]} transparent depthWrite={false} depthTest={false} />
        </sprite>
      ))}
    </group>
  );
}

const TechStack = () => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [active, setActive] = useState(false);
  const mobile = typeof window !== "undefined" && innerWidth < 760;
  const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => setActive(Boolean(e?.isIntersecting)),
      { threshold: 0.15, rootMargin: "10% 0px" });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <div className="techstack" ref={ref} role="region"
      aria-labelledby="tech-stack-title" aria-describedby="tech-stack-description">
      <h2 id="tech-stack-title" className="depth-heading" data-text="My Techstack"> My Techstack</h2>
      <p id="tech-stack-description" className="sr-only">
        A rotating 3D globe of Ansh Parmar's tools: {SKILLS.map((s) => s.label).join(", ")}.
      </p>
      <Canvas className="tech-canvas" dpr={[1, mobile ? 1.5 : 2]} frameloop={active && !reduced ? "always" : "demand"}
        camera={{ position: [0, 0, mobile ? 19 : 15.5], fov: 42 }}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        style={{ touchAction: "pan-y" }}>
        <Globe active={active} mobile={mobile} />
      </Canvas>
    </div>
  );
};

export default TechStack;
