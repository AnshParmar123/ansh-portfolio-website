import { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { neuralFieldConfig } from "./config";
import "./living-neural-field.css";

/**
 * Signal Terrain — an endless grid of light rolling toward a horizon like a data ocean.
 * Layered sine waves in the vertex shader, cursor ripples, colour by height (violet → pink → lime),
 * distance fog. Scroll lifts the camera and raises the swell.
 */

const vert = /* glsl */ `
  uniform float uTime; uniform float uPixel; uniform float uAmp; uniform vec3 uHit; uniform float uSize;
  attribute float aSeed;
  varying float vH; varying float vFog; varying float vSeed;
  void main(){
    vec3 p = position;
    float t = uTime;
    float h = sin(p.x*0.35 + t*0.7) * 0.55
            + sin(p.z*0.28 - t*0.55) * 0.65
            + sin((p.x+p.z)*0.18 + t*0.35) * 0.9;
    // cursor ripple
    float d = distance(p.xz, uHit.xz);
    h += sin(d*1.6 - t*5.0) * exp(-d*0.45) * 1.1 * uHit.y;
    p.y += h * uAmp;
    vH = clamp(h*0.28 + 0.5, 0.0, 1.0);
    vec4 mv = modelViewMatrix * vec4(p,1.0);
    gl_Position = projectionMatrix * mv;
    vFog = smoothstep(70.0, 8.0, -mv.z);
    vSeed = aSeed;
    gl_PointSize = uSize * uPixel * (0.6 + aSeed*0.8) / -mv.z;
  }`;

const frag = /* glsl */ `
  uniform vec3 uLime; uniform vec3 uPink; uniform vec3 uViolet;
  varying float vH; varying float vFog; varying float vSeed;
  void main(){
    float d = length(gl_PointCoord-0.5); if(d>0.5) discard;
    vec3 col = mix(uViolet, uPink, smoothstep(0.15,0.6,vH));
    col = mix(col, uLime, smoothstep(0.62,0.95,vH));
    float a = pow(1.0-d*2.0, 1.4) * vFog * (0.35 + vH*0.65) * 0.5;
    gl_FragColor = vec4(col, a);
  }`;

const state = { p: 0, mx: 0, my: 0, energy: 0 };

function Terrain({ mobile }: { mobile: boolean }) {
  const cols = mobile ? 90 : 190, rows = mobile ? 70 : 150, w = 90, dpt = 80;
  const geo = useMemo(() => {
    const n = cols * rows, pos = new Float32Array(n * 3), seed = new Float32Array(n);
    let i = 0;
    for (let z = 0; z < rows; z++) for (let x = 0; x < cols; x++, i++) {
      pos.set([(x / (cols - 1) - 0.5) * w, 0, -(z / (rows - 1)) * dpt + 6], i * 3);
      seed[i] = Math.random();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    return g;
  }, [cols, rows]);
  useEffect(() => () => geo.dispose(), [geo]);

  const uniforms = useMemo(() => ({
    uTime: { value: 0 }, uAmp: { value: 1 }, uHit: { value: new THREE.Vector3(0, 0, 999) },
    uPixel: { value: Math.min(window.devicePixelRatio, neuralFieldConfig.dpr) },
    uSize: { value: mobile ? 34 : 46 },
    uLime: { value: new THREE.Color(neuralFieldConfig.colors.lime) },
    uPink: { value: new THREE.Color(neuralFieldConfig.colors.pink) },
    uViolet: { value: new THREE.Color(neuralFieldConfig.colors.violet) },
  }), [mobile]);

  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), []);
  const hit = useMemo(() => new THREE.Vector3(), []);
  const ndc = useMemo(() => new THREE.Vector2(), []);
  const sm = useMemo(() => ({ v: 0, rip: 0 }), []);

  useFrame((st, dt) => {
    const k = Math.min(1, dt * 2.5);
    sm.v += (state.p - sm.v) * k;
    uniforms.uTime.value = st.clock.elapsedTime;
    uniforms.uAmp.value = 0.9 + sm.v * 1.3 + state.energy * 0.6;
    // camera glides forward & up as you scroll
    const cam = st.camera;
    cam.position.x += ((state.mx * 2.2) - cam.position.x) * k * 0.5;
    cam.position.y += ((3.2 + sm.v * 5.5) - cam.position.y) * k;
    cam.position.z += ((9 - sm.v * 6) - cam.position.z) * k;
    cam.lookAt(0, 1.2 + sm.v * 1.5, -22);
    // cursor -> point on the terrain
    ndc.set(state.mx, state.my);
    st.raycaster.setFromCamera(ndc, cam);
    const ok = st.raycaster.ray.intersectPlane(plane, hit);
    uniforms.uHit.value.x = ok ? hit.x : 0;
    uniforms.uHit.value.z = ok ? hit.z : 999;
    sm.rip += (((state.mx !== 0 || state.my !== 0) ? 1 : 0) - sm.rip) * k;
    uniforms.uHit.value.y = sm.rip;
  });

  return (
    <points geometry={geo} frustumCulled={false}>
      <shaderMaterial vertexShader={vert} fragmentShader={frag} uniforms={uniforms}
        transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

export default function WaveField() {
  const [ok, setOk] = useState(false);
  const [on, setOn] = useState(true);
  const [energized, setEnergized] = useState(false);
  const mobile = typeof window !== "undefined" && innerWidth < 760;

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
        camera={{ position: [0, 3.2, 9], fov: 55, near: 0.1, far: 200 }}
        gl={{ alpha: false, antialias: false, powerPreference: "high-performance" }}>
        <color attach="background" args={["#030405"]} />
        <Terrain mobile={mobile} />
        {!mobile && (
          <EffectComposer multisampling={0}>
            <Bloom intensity={0.3} luminanceThreshold={0.5} mipmapBlur />
          </EffectComposer>
        )}
      </Canvas>
    </div>
  );
}
