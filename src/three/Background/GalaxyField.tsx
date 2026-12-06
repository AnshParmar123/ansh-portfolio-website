import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { neuralFieldConfig } from "./config";
import "./living-neural-field.css";

/**
 * Signal Galaxy — a spiral galaxy of light the camera flies through as you scroll.
 * Differential rotation, cursor-warp (particles bend away from the pointer),
 * lime → pink → violet gradient from core to rim, plus a deep star layer.
 */

const vert = /* glsl */ `
  uniform float uTime; uniform vec2 uMouse; uniform float uPixel; uniform float uSize;
  attribute float aSeed; attribute float aRadius;
  varying float vSeed; varying float vRad; varying float vDepth;
  void main(){
    vec3 p = position;
    // differential rotation: the core spins faster than the rim
    float a = uTime * 0.22 / (0.6 + aRadius * 0.55);
    float c = cos(a), s = sin(a);
    p.xz = mat2(c, -s, s, c) * p.xz;
    // gentle breathing
    p.y += sin(uTime * 0.6 + aSeed * 30.0) * 0.05;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vec4 gp = projectionMatrix * mv;
    // cursor warp in screen space
    vec2 ndc = gp.xy / gp.w;
    vec2 d = ndc - uMouse;
    float dist = length(d);
    float push = smoothstep(0.38, 0.0, dist);
    gp.xy += normalize(d + 1e-4) * push * 0.16 * gp.w;
    gl_Position = gp;
    float tw = 0.75 + 0.25 * sin(uTime * 2.0 + aSeed * 60.0);
    gl_PointSize = uSize * uPixel * (0.5 + aSeed * 1.4) * tw * (1.0 / -mv.z) * (1.0 + push * 1.2);
    vSeed = aSeed; vRad = aRadius; vDepth = -mv.z;
  }`;

const frag = /* glsl */ `
  uniform vec3 uLime; uniform vec3 uPink; uniform vec3 uViolet;
  varying float vSeed; varying float vRad; varying float vDepth;
  void main(){
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float t = clamp(vRad / 9.0, 0.0, 1.0);
    vec3 col = mix(uLime, uPink, smoothstep(0.0, 0.45, t));
    col = mix(col, uViolet, smoothstep(0.35, 1.0, t));
    col = mix(col, vec3(1.0), step(0.97, vSeed) * 0.7);
    float a = pow(1.0 - d * 2.0, 1.6) * (0.55 + 0.45 * vSeed);
    a *= smoothstep(0.5, 3.0, vDepth);
    gl_FragColor = vec4(col, a * 0.42);
  }`;

const starVert = /* glsl */ `
  uniform float uPixel; attribute float aSeed; varying float vSeed;
  void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); gl_Position = projectionMatrix * mv;
    gl_PointSize = (1.0 + aSeed * 2.2) * uPixel; vSeed = aSeed; }`;
const starFrag = /* glsl */ `
  varying float vSeed;
  void main(){ float d = length(gl_PointCoord-0.5); if(d>0.5) discard;
    gl_FragColor = vec4(vec3(0.75,0.8,1.0), (1.0-d*2.0) * (0.08 + vSeed*0.18)); }`;

function buildGalaxy(n: number) {
  const pos = new Float32Array(n * 3), seed = new Float32Array(n), rad = new Float32Array(n);
  const arms = 3, R = 9;
  for (let i = 0; i < n; i++) {
    const r = Math.pow(Math.random(), 0.65) * R;
    const arm = i % arms;
    const spin = r * 0.55;
    const spread = (Math.random() - 0.5) * (0.25 + r * 0.16) * (Math.random() < 0.3 ? 2.2 : 1);
    const ang = (arm / arms) * Math.PI * 2 + spin + spread;
    const thick = (Math.random() - 0.5) * (0.55 / (0.6 + r * 0.35));
    pos.set([Math.cos(ang) * r, thick, Math.sin(ang) * r], i * 3);
    seed[i] = Math.random(); rad[i] = r;
  }
  return { pos, seed, rad };
}

const state = { p: 0, mx: 0, my: 0, energy: 0 };

function Galaxy({ count, mobile }: { count: number; mobile: boolean }) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const grp = useRef<THREE.Group>(null);
  const d = useMemo(() => buildGalaxy(count), [count]);
  const stars = useMemo(() => {
    const n = mobile ? 600 : 1800, pos = new Float32Array(n * 3), seed = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const v = new THREE.Vector3().randomDirection().multiplyScalar(30 + Math.random() * 40);
      pos.set([v.x, v.y, v.z], i * 3); seed[i] = Math.random();
    }
    return { pos, seed };
  }, [mobile]);
  const uniforms = useMemo(() => ({
    uTime: { value: 0 }, uMouse: { value: new THREE.Vector2(9, 9) },
    uPixel: { value: Math.min(window.devicePixelRatio, neuralFieldConfig.dpr) },
    uSize: { value: mobile ? 26 : 32 },
    uLime: { value: new THREE.Color(neuralFieldConfig.colors.lime) },
    uPink: { value: new THREE.Color(neuralFieldConfig.colors.pink) },
    uViolet: { value: new THREE.Color(neuralFieldConfig.colors.violet) },
  }), [mobile]);
  const starUniforms = useMemo(() => ({ uPixel: { value: Math.min(window.devicePixelRatio, 2) } }), []);
  const sm = useRef(0);
  const look = useMemo(() => new THREE.Vector3(), []);

  useFrame((st, dt) => {
    const k = Math.min(1, dt * 2.5);
    sm.current += (state.p - sm.current) * k;
    const s = sm.current;
    const u = mat.current!.uniforms;
    u.uTime.value = st.clock.elapsedTime;
    u.uMouse.value.x += (state.mx - u.uMouse.value.x) * Math.min(1, dt * 8);
    u.uMouse.value.y += (state.my - u.uMouse.value.y) * Math.min(1, dt * 8);
    // fly-through: start high above the galaxy, swoop down and in toward the core
    const ease = s * s * (3 - 2 * s);
    const cam = st.camera;
    cam.position.x += ((state.mx * 0.8 + Math.sin(s * Math.PI) * 3.5) - cam.position.x) * k;
    cam.position.y += ((8.5 - ease * 7.6) - cam.position.y) * k;
    cam.position.z += ((14 - ease * 8.5) - cam.position.z) * k;
    look.set(0, -0.2 + ease * 0.6, 0);
    cam.lookAt(look);
    cam.rotation.z += ((-state.mx * 0.05 + ease * 0.25) - cam.rotation.z) * k * 0.4;
    const g = grp.current!;
    g.rotation.z += ((state.energy ? 0.12 : 0) - g.rotation.z) * k;
    uniforms.uSize.value += ((mobile ? 26 : 32) * (1 + state.energy * 0.35) - uniforms.uSize.value) * k;
  });

  return (
    <>
      <group ref={grp}>
        <points frustumCulled={false}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[d.pos, 3]} />
            <bufferAttribute attach="attributes-aSeed" args={[d.seed, 1]} />
            <bufferAttribute attach="attributes-aRadius" args={[d.rad, 1]} />
          </bufferGeometry>
          <shaderMaterial ref={mat} vertexShader={vert} fragmentShader={frag} uniforms={uniforms}
            transparent depthWrite={false} blending={THREE.AdditiveBlending} />
        </points>
      </group>
      <points frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[stars.pos, 3]} />
          <bufferAttribute attach="attributes-aSeed" args={[stars.seed, 1]} />
        </bufferGeometry>
        <shaderMaterial vertexShader={starVert} fragmentShader={starFrag} uniforms={starUniforms}
          transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
    </>
  );
}

export default function GalaxyField() {
  const [ok, setOk] = useState(false);
  const [on, setOn] = useState(true);
  const [energized, setEnergized] = useState(false);
  const mobile = typeof window !== "undefined" && innerWidth < 760;
  const lowPower = (navigator.hardwareConcurrency ?? 4) <= 4;
  const count = mobile
    ? neuralFieldConfig.particles.mobile
    : lowPower ? neuralFieldConfig.particles.lowPower : neuralFieldConfig.particles.desktop;

  useEffect(() => {
    setOk(!!document.createElement("canvas").getContext("webgl2"));
    const vis = () => setOn(!document.hidden);
    const scroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      state.p = max > 0 ? Math.min(1, scrollY / max) : 0;
    };
    const move = (e: PointerEvent) => {
      state.mx = (e.clientX / innerWidth) * 2 - 1;
      state.my = -((e.clientY / innerHeight) * 2 - 1);
    };
    const energy = (e: Event) => {
      const v = Boolean((e as CustomEvent<boolean>).detail);
      state.energy = v ? 1 : 0; setEnergized(v);
    };
    document.addEventListener("visibilitychange", vis);
    addEventListener("scroll", scroll, { passive: true });
    addEventListener("pointermove", move);
    addEventListener("neural-field-energy", energy);
    scroll();
    return () => {
      document.removeEventListener("visibilitychange", vis);
      removeEventListener("scroll", scroll);
      removeEventListener("pointermove", move);
      removeEventListener("neural-field-energy", energy);
    };
  }, []);

  if (!ok) return null;
  return (
    <div className={`living-neural-field${energized ? " is-energized" : ""}`} aria-hidden="true">
      <Canvas dpr={[1, mobile ? 1.25 : neuralFieldConfig.dpr]} frameloop={on ? "always" : "never"}
        camera={{ position: [0, 8.5, 14], fov: 50, near: 0.1, far: 200 }}
        gl={{ alpha: false, antialias: false, powerPreference: "high-performance" }}>
        <color attach="background" args={["#030405"]} />
        <Galaxy count={count} mobile={mobile} />
        {!mobile && (
          <EffectComposer multisampling={0}>
            <Bloom intensity={neuralFieldConfig.bloomIntensity - 0.12} luminanceThreshold={0.6} mipmapBlur />
          </EffectComposer>
        )}
      </Canvas>
    </div>
  );
}
