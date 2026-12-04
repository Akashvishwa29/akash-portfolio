"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

interface TopographicBackgroundProps {
  isLight: boolean;
}

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;
  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uMouse;
  uniform vec2 uResolution;
  uniform float uIsLight;

  // Simplex 2D noise
  vec3 permute(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }

  float snoise(vec2 v) {
    const vec4 C = vec4(
      0.211324865405187,
      0.366025403784439,
     -0.577350269189626,
      0.024390243902439
    );
    vec2 i  = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod(i, 289.0);
    vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
    vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
    m = m * m;
    m = m * m;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
    vec3 g;
    g.x  = a0.x  * x0.x  + h.x  * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.55;
    for (int i = 0; i < 3; i++) {
      v += a * snoise(p);
      p *= 1.9;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
    vec2 uv = (vUv - 0.5) * aspect;

    // Subtle mouse repulsion & scroll drift
    vec2 mouseOffset = (uMouse - 0.5) * 0.16;
    vec2 p = uv * 1.45 + vec2(0.0, -uScroll * 0.45) + mouseOffset;

    float n = fbm(p + vec2(uTime * 0.028, -uTime * 0.02));
    float n2 = fbm(p * 1.6 - vec2(uTime * 0.015, uTime * 0.025));

    // Topographic isolines (subtle, razor-thin architectural lines)
    float contourFreq = 11.0;
    float f = n * contourFreq;
    float df = fwidth(f);
    float line = 1.0 - smoothstep(0.0, max(df * 1.15, 0.018), abs(fract(f - 0.5) - 0.5));

    // Secondary subtle isolines
    float f2 = n2 * 7.0;
    float df2 = fwidth(f2);
    float line2 = 1.0 - smoothstep(0.0, max(df2 * 1.25, 0.02), abs(fract(f2 - 0.5) - 0.5));

    // Mouse proximity glow (restrained)
    float distToMouse = length((vUv - uMouse) * aspect);
    float mouseGlow = exp(-distToMouse * 3.8);

    vec3 darkBg = vec3(0.073, 0.080, 0.073);
    vec3 lightBg = vec3(0.960, 0.970, 0.966);
    vec3 baseBg = mix(darkBg, lightBg, uIsLight);

    vec3 mint = vec3(0.204, 0.827, 0.600);
    vec3 ice = vec3(0.490, 0.827, 0.988);

    float lineAlpha = mix(0.085, 0.065, uIsLight);
    vec3 lineColor = mix(mint, ice, smoothstep(-0.3, 0.5, n2));

    vec3 color = baseBg;
    color = mix(color, lineColor, line * (lineAlpha + mouseGlow * 0.045));
    color = mix(color, ice, line2 * (lineAlpha * 0.35));

    gl_FragColor = vec4(color, 1.0);
  }
`;

export function TopographicBackground({ isLight }: TopographicBackgroundProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isLightRef = useRef(isLight);

  useEffect(() => {
    isLightRef.current = isLight;
  }, [isLight]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 0.85));
    renderer.setSize(window.innerWidth, window.innerHeight);
    container.appendChild(renderer.domElement);

    const uniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
      uIsLight: { value: isLightRef.current ? 1.0 : 0.0 },
    };

    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      depthWrite: false,
      depthTest: false,
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const targetMouse = new THREE.Vector2(0.5, 0.5);

    const onPointerMove = (e: PointerEvent) => {
      targetMouse.x = e.clientX / Math.max(window.innerWidth, 1);
      targetMouse.y = 1.0 - e.clientY / Math.max(window.innerHeight, 1);
    };

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setSize(w, h);
      uniforms.uResolution.value.set(w, h);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", onResize);

    let rafId = 0;
    let lastFrame = -Infinity;

    const animate = (time: number) => {
      rafId = requestAnimationFrame(animate);
      if (time - lastFrame < 32) return;
      lastFrame = time;
      const elapsed = reducedMotion ? 0 : time / 1000;
      uniforms.uTime.value = elapsed;

      const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      uniforms.uScroll.value = window.scrollY / maxScroll;

      uniforms.uMouse.value.lerp(targetMouse, 0.05);
      const targetLight = isLightRef.current ? 1.0 : 0.0;
      uniforms.uIsLight.value += (targetLight - uniforms.uIsLight.value) * 0.08;

      renderer.render(scene, camera);
    };

    if (!reducedMotion) rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="terrain-field pointer-events-none fixed inset-0 z-0"
    />
  );
}
