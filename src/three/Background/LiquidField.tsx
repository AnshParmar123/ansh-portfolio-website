import { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { liquidConfig, neuralFieldConfig } from "./config";
import "./living-neural-field.css";

/**
 * Liquid Aurora — domain-warped flow field that behaves like ink in water.
 * Your cursor/finger drags a glowing wake through it, scroll shifts the current,
 * and thin contour lines give the surface a 3D topographic feel.
 */

const TRAIL: number = liquidConfig.trailLength;

const vert = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const frag = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime; uniform float uScroll; uniform vec2 uRes; uniform int uOct; uniform float uEnergy;
  uniform vec3 uTrail[${TRAIL}];
  uniform vec3 uLime; uniform vec3 uPink; uniform vec3 uViolet;

  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p){
    vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
    return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
  }
  float fbm(vec2 p){
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++){ if (i >= uOct) break; v += a * noise(p); p = p*2.02 + 7.3; a *= 0.5; }
    return v;
  }

  void main(){
    vec2 uv = vUv; uv.x *= uRes.x / uRes.y;
    vec2 p = uv * 1.25;
    float t = uTime * 0.045 + uScroll * 1.8;

    // cursor wake: pushes the fluid and adds glow
    float glow = 0.0;
    for (int i = 0; i < ${TRAIL}; i++){
      vec2 tp = vec2(uTrail[i].x * uRes.x / uRes.y, uTrail[i].y);
      vec2 d = uv - tp;
      float w = uTrail[i].z * exp(-dot(d, d) * 14.0);
      p += d * w * 0.55;
      glow += w;
    }

    vec2 q = vec2(fbm(p + t), fbm(p + vec2(5.2, 1.3) - t));
    vec2 r = vec2(fbm(p + 3.6*q + vec2(1.7, 9.2) + t*1.4), fbm(p + 3.6*q + vec2(8.3, 2.8) - t*1.1));
    float f = fbm(p + 3.6*r);

    vec3 col = vec3(0.012, 0.014, 0.02);
    col = mix(col, uViolet * 0.7, smoothstep(0.22, 0.8, f) * 0.85);
    col = mix(col, uPink * 0.75, smoothstep(0.35, 0.95, r.x) * smoothstep(0.35, 0.8, f) * 0.6);
    // topographic contour lines (gives depth)
    float line = smoothstep(0.012, 0.0, abs(fract(f * 9.0) - 0.5) - 0.47);
    col += uLime * line * 0.22 * (0.4 + f);
    // bright ridges
    col += uLime * pow(smoothstep(0.55, 0.9, f), 3.0) * 0.22;
    // cursor glow
    col += mix(uViolet, uLime, 0.5) * glow * 0.09;
    col *= 1.0 + uEnergy * 0.35;

    // readability: keep it a dim atmosphere
    col *= ${liquidConfig.brightness.toFixed(2)};
    float vig = smoothstep(1.25, 0.2, length(vUv - 0.5) * 1.4);
    col *= mix(0.75, 1.0, vig);
    col += (hash(gl_FragCoord.xy + uTime) - 0.5) * 0.018; // film grain
    gl_FragColor = vec4(col, 1.0);
  }`;

const state = { p: 0, mx: 0.5, my: 0.5, moved: false, energy: 0 };

function Liquid({ mobile }: { mobile: boolean }) {
  const { size } = useThree();
  const trail = useMemo(() => Array.from({ length: TRAIL }, () => new THREE.Vector3(0.5, 0.5, 0)), []);
  const uniforms = useMemo(() => ({
    uTime: { value: 0 }, uScroll: { value: 0 }, uEnergy: { value: 0 },
    uRes: { value: new THREE.Vector2(1, 1) }, uOct: { value: mobile ? liquidConfig.octaves.mobile : (navigator.hardwareConcurrency ?? 8) <= 4 ? liquidConfig.octaves.lowPower : liquidConfig.octaves.desktop },
    uTrail: { value: trail },
    uLime: { value: new THREE.Color(neuralFieldConfig.colors.lime) },
    uPink: { value: new THREE.Color(neuralFieldConfig.colors.pink) },
    uViolet: { value: new THREE.Color(neuralFieldConfig.colors.violet) },
  }), [mobile, trail]);
  const sm = useMemo(() => ({ s: 0, head: 0, lx: 0.5, ly: 0.5, acc: 0 }), []);

  useFrame((st, dt) => {
    uniforms.uTime.value = st.clock.elapsedTime;
    uniforms.uRes.value.set(size.width, size.height);
    sm.s += (state.p - sm.s) * Math.min(1, dt * 2);
    uniforms.uScroll.value = sm.s;
    uniforms.uEnergy.value += (state.energy - uniforms.uEnergy.value) * Math.min(1, dt * 4);
    // fade existing wake, push a new head point when the pointer moves
    for (const v of trail) v.z *= Math.pow(liquidConfig.trailFade, dt);
    const dx = state.mx - sm.lx, dy = state.my - sm.ly;
    sm.acc += dt;
    if (state.moved && (dx * dx + dy * dy > 0.00002) && sm.acc > 0.016) {
      sm.head = (sm.head + 1) % TRAIL;
      trail[sm.head].set(state.mx, state.my, Math.min(1, 0.5 + Math.hypot(dx, dy) * 12));
      sm.lx = state.mx; sm.ly = state.my; sm.acc = 0;
    }
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial vertexShader={vert} fragmentShader={frag} uniforms={uniforms} depthTest={false} depthWrite={false} />
    </mesh>
  );
}

export default function LiquidField() {
  const [ok, setOk] = useState(false);
  const [on, setOn] = useState(true);
  const [energized, setEnergized] = useState(false);
  const mobile = typeof window !== "undefined" && innerWidth < 760;
  const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    setOk(!!document.createElement("canvas").getContext("webgl2"));
    const vis = () => setOn(!document.hidden);
    const scroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      state.p = max > 0 ? Math.min(1, scrollY / max) : 0;
    };
    const move = (e: PointerEvent) => {
      state.mx = e.clientX / innerWidth;
      state.my = 1 - e.clientY / innerHeight;
      state.moved = true;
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
      <Canvas dpr={[1, mobile ? liquidConfig.dpr.mobile : liquidConfig.dpr.desktop]} frameloop={reduced ? "demand" : on ? "always" : "never"}
        gl={{ alpha: false, antialias: false, powerPreference: "high-performance" }}>
        <Liquid mobile={mobile} />
      </Canvas>
    </div>
  );
}
