"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface ProjectStageCanvasProps {
  screenshot: string;
  morphShape: import("@/data/portfolio").ProjectData["morphShape"];
  accentHex: string;
  progressRef: React.MutableRefObject<number>;
}

const IMAGE_VERTEX = /* glsl */ `
  varying vec2 vUv;
  uniform float uProgress;
  uniform vec2 uMouse;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Subtle 3D perspective settle as scroll progresses
    float settle = smoothstep(0.0, 0.72, uProgress);
    float tiltY = uMouse.x * 0.065 * settle + (1.0 - settle) * 0.14;
    float tiltX = -uMouse.y * 0.045 * settle + (1.0 - settle) * 0.08;

    float cy = cos(tiltY);
    float sy = sin(tiltY);
    pos = vec3(pos.x * cy - pos.z * sy, pos.y, pos.x * sy + pos.z * cy);

    float cx = cos(tiltX);
    float sx = sin(tiltX);
    pos = vec3(pos.x, pos.y * cx - pos.z * sx, pos.y * sx + pos.z * cx);

    float fold = 1.0 - smoothstep(0.15, 0.85, uProgress);
    pos.z += sin(uv.x * 12.566 + uv.y * 3.1416) * fold * 0.23;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const IMAGE_FRAGMENT = /* glsl */ `
  precision highp float;

  varying vec2 vUv;
  uniform sampler2D uTexture;
  uniform float uProgress;
  uniform float uMode;
  uniform vec3 uAccent;
  uniform float uHasTexture;

  void main() {
    if (uHasTexture < 0.5) discard;

    float reveal = smoothstep(0.18, 0.78, uProgress);

    float mask = 0.0;
    float edge = 0.0;

    if (uMode < 0.5) {
      // Clipzy AI: crisp vertical cinema curtain reveal
      float distFromCenter = abs(vUv.x - 0.5) * 2.0;
      float threshold = reveal * 1.08;
      mask = (1.0 - smoothstep(threshold - 0.04, threshold, distFromCenter));
      edge = (1.0 - smoothstep(0.0, 0.025, abs(distFromCenter - threshold))) * (1.0 - smoothstep(0.92, 1.0, reveal));
    } else if (uMode < 1.5) {
      // Kirana AI: structured architectural grid-cell reveal
      vec2 grid = floor(vUv * vec2(12.0, 8.0)) / vec2(12.0, 8.0);
      float cellOrder = (grid.x * 0.6 + (1.0 - grid.y) * 0.4);
      float threshold = reveal * 1.12;
      mask = (1.0 - smoothstep(threshold - 0.08, threshold, cellOrder));
      edge = (1.0 - smoothstep(0.0, 0.03, abs(cellOrder - threshold))) * (1.0 - smoothstep(0.92, 1.0, reveal));
    } else if (uMode < 2.5) {
      // Tryons: flowing diagonal cloth wave reveal
      float wave = vUv.x * 0.65 + (1.0 - vUv.y) * 0.35 + sin(vUv.y * 8.0) * 0.04;
      float threshold = reveal * 1.12;
      mask = (1.0 - smoothstep(threshold - 0.06, threshold, wave));
      edge = (1.0 - smoothstep(0.0, 0.025, abs(wave - threshold))) * (1.0 - smoothstep(0.92, 1.0, reveal));
    }

    if (uMode > 2.5) {
      float line = floor((1.0 - vUv.y) * 18.0) / 18.0;
      float typeOrder = line * 0.83 + vUv.x * 0.15;
      mask = 1.0 - smoothstep(reveal - 0.018, reveal, typeOrder);
      edge = (1.0 - smoothstep(0.0, 0.025, abs(typeOrder - reveal))) * (1.0 - smoothstep(0.9, 1.0, reveal));
    }
    vec2 distortion = vec2(sin(vUv.y * 24.0), cos(vUv.x * 16.0)) * edge * (1.0 - reveal) * 0.028;
    vec4 tex = texture2D(uTexture, clamp(vUv + distortion, 0.0, 1.0));
    vec3 finalColor = mix(tex.rgb, uAccent, edge * 0.55);
    float alpha = mask * tex.a;
    if (alpha < 0.01) discard;

    gl_FragColor = vec4(finalColor, alpha);
    #include <colorspace_fragment>
  }
`;

const PARTICLE_VERTEX = /* glsl */ `
  attribute vec3 aFormation;
  attribute vec3 aTarget;
  attribute float aScale;
  attribute float aPhase;

  varying float vAlpha;
  varying float vColorMix;
  varying vec2 vSample;

  uniform float uTime;
  uniform float uProgress;
  uniform vec2 uMouse;
  uniform float uPixelRatio;

  void main() {
    // Particles morph from 3D geometric formation -> exact screenshot plane lattice
    float morph = smoothstep(0.05, 0.72, uProgress);
    vec3 pos = mix(aFormation, aTarget, morph);
    float current = sin(morph * 3.14159);
    pos.z += current * sin(aPhase + morph * 5.0) * 0.43;
    vSample = aTarget.xy / vec2(3.2, 2.0) + 0.5;

    // Gentle precision drift only while in formation
    float idleAmt = (1.0 - morph) * 0.03;
    pos.x += sin(uTime * 0.9 + aPhase) * idleAmt;
    pos.y += cos(uTime * 0.8 + aPhase * 1.2) * idleAmt;

    // Match the plane's subtle 3D perspective tilt
    float settle = smoothstep(0.0, 0.72, uProgress);
    float tiltY = uMouse.x * 0.065 * settle + (1.0 - settle) * 0.14;
    float tiltX = -uMouse.y * 0.045 * settle + (1.0 - settle) * 0.08;

    float cy = cos(tiltY);
    float sy = sin(tiltY);
    pos = vec3(pos.x * cy - pos.z * sy, pos.y, pos.x * sy + pos.z * cy);

    float cx = cos(tiltX);
    float sx = sin(tiltX);
    pos = vec3(pos.x, pos.y * cx - pos.z * sx, pos.y * sx + pos.z * cx);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    // Tiny, razor-sharp 3D micro-particles
    gl_PointSize = clamp(aScale * uPixelRatio * (11.0 / max(-mvPosition.z, 1.5)), 1.4, 3.4);

    // Fade interior particles out cleanly once the sharp screenshot is revealed,
    // leaving a subtle crisp perimeter/depth presence
    float fadeAfterReveal = 1.0 - smoothstep(0.62, 0.94, uProgress);
    vAlpha = 0.82 * fadeAfterReveal;
    vColorMix = fract(aPhase * 0.3183);
  }
`;

const PARTICLE_FRAGMENT = /* glsl */ `
  varying float vAlpha;
  varying float vColorMix;
  varying vec2 vSample;
  uniform vec3 uAccent;
  uniform sampler2D uTexture;
  uniform float uProgress;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float mask = (1.0 - smoothstep(0.2, 0.5, d));
    vec3 ice = vec3(0.490, 0.827, 0.988);
    vec3 col = mix(uAccent, ice, vColorMix * 0.5);
    vec3 sampled = texture2D(uTexture, vSample).rgb;
    gl_FragColor = vec4(mix(col, sampled, smoothstep(0.12, 0.76, uProgress) * 0.88), mask * vAlpha);
    #include <colorspace_fragment>
  }
`;

export function ProjectStageCanvas({
  screenshot,
  morphShape,
  accentHex,
  progressRef,
}: ProjectStageCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const lowPower = navigator.hardwareConcurrency <= 4;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      34,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      30
    );
    camera.position.set(0, 0, 3.3);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio, lowPower ? 1 : 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const accentColor = new THREE.Color(accentHex);
    const modeValue = { clipzy: 0, kirana: 1, tryons: 2, blog: 3 }[morphShape];

    // 1. Screenshot Plane
    const planeW = 3.2;
    const planeH = 2.0;
    const planeGeo = new THREE.PlaneGeometry(planeW, planeH, 56, 34);

    const planeUniforms = {
      uTexture: { value: null as THREE.Texture | null },
      uProgress: { value: 0 },
      uMode: { value: modeValue },
      uAccent: { value: accentColor },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uHasTexture: { value: 0.0 },
    };

    const planeMat = new THREE.ShaderMaterial({
      vertexShader: IMAGE_VERTEX,
      fragmentShader: IMAGE_FRAGMENT,
      uniforms: planeUniforms,
      transparent: true,
    });

    const planeMesh = new THREE.Mesh(planeGeo, planeMat);
    scene.add(planeMesh);

    const loader = new THREE.TextureLoader();
    let loadedTexture: THREE.Texture | null = null;
    let disposed = false;
    loader.load(screenshot, (tex) => {
      if (disposed) {
        tex.dispose();
        return;
      }
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      loadedTexture = tex;
      planeUniforms.uTexture.value = tex;
      planeUniforms.uHasTexture.value = 1.0;
      setReady(true);
    });

    // 2. Structured 3D Particle Lattice
    const cols = lowPower ? 76 : 128;
    const rows = lowPower ? 48 : 80;
    const count = cols * rows;

    const targets = new Float32Array(count * 3);
    const formations = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        const i3 = i * 3;
        const u = c / (cols - 1);
        const v = r / (rows - 1);

        // Exact 16:10 screenshot target coordinates
        const tx = (u - 0.5) * planeW;
        const ty = (v - 0.5) * planeH;
        targets[i3] = tx;
        targets[i3 + 1] = ty;
        targets[i3 + 2] = 0.015;

        // Distinct geometric formation per project
        if (morphShape === "clipzy") {
          const track = Math.floor(v * 4);
          const envelope = 0.14 + 0.12 * Math.abs(Math.sin(u * 31) * Math.cos(u * 13));
          formations[i3] = (u - 0.5) * 3.05;
          formations[i3 + 1] = (track - 1.5) * 0.36 + Math.sin(c * 1.7) * envelope * (v * 4 % 1);
          formations[i3 + 2] = Math.sin(u * 5 + track) * 0.38 + track * 0.13;
        } else if (morphShape === "kirana") {
          const shelf = Math.min(3, Math.floor(v * 4));
          const bin = Math.min(6, Math.floor(u * 7));
          const localX = u * 7 % 1 - 0.5;
          const localY = v * 4 % 1 - 0.5;
          const height = 0.17 + 0.12 * Math.sin(bin * 11 + shelf);
          formations[i3] = (bin - 3) * 0.39 + localX * 0.26;
          formations[i3 + 1] = (shelf - 1.5) * 0.39 + localY * height;
          formations[i3 + 2] = ((r + c) % 5) * 0.067 - shelf * 0.14;
        } else if (morphShape === "blog") {
          const line = Math.floor(v * 11);
          const offset = Math.sin(line * 2.4) * 0.38;
          formations[i3] = (u - 0.5) * (2.4 - Math.abs(offset)) + offset * 0.56;
          formations[i3 + 1] = (line - 5) * 0.12 + (v * 11 % 1 - 0.5) * 0.044;
          formations[i3 + 2] = Math.cos(u * 4 + line * 0.35) * 0.25;
        } else {
          // Draped 3D cloth wave mesh
          const gx = (u - 0.5) * 2.9;
          const gy = (v - 0.5) * 1.85;
          formations[i3] = gx;
          formations[i3 + 1] = gy;
          formations[i3 + 2] =
            Math.sin(gx * 2.6 + gy * 1.4) * 0.24 + Math.cos(gy * 2.8) * 0.14;
        }

        scales[i] = (c + r) % 6 === 0 ? 1.25 : 0.85;
        phases[i] = (i * 0.17) % (Math.PI * 2);
      }
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(targets, 3));
    pGeo.setAttribute("aTarget", new THREE.BufferAttribute(targets, 3));
    pGeo.setAttribute("aFormation", new THREE.BufferAttribute(formations, 3));
    pGeo.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));
    pGeo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));

    const pUniforms = {
      uTexture: planeUniforms.uTexture,
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uPixelRatio: { value: dpr },
      uAccent: { value: accentColor },
    };

    const pMat = new THREE.ShaderMaterial({
      vertexShader: PARTICLE_VERTEX,
      fragmentShader: PARTICLE_FRAGMENT,
      uniforms: pUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });

    const points = new THREE.Points(pGeo, pMat);
    scene.add(points);

    const targetMouse = new THREE.Vector2(0, 0);
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      targetMouse.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      targetMouse.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };

    const onPointerLeave = () => {
      targetMouse.set(0, 0);
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const pointerArea = container.parentElement ?? container;
    pointerArea.addEventListener("pointermove", onPointerMove, { passive: true });
    pointerArea.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("resize", onResize);

    let rafId = 0;
    const animate = (time: number) => {
      rafId = requestAnimationFrame(animate);
      const progress = progressRef.current;
      const entry = THREE.MathUtils.smoothstep(progress, 0.06, 0.46);
      const exit = THREE.MathUtils.smoothstep(progress, 0.76, 0.99);
      const reconstruction = entry * (1 - exit);
      planeUniforms.uProgress.value = reconstruction;
      pUniforms.uProgress.value = reconstruction;
      pUniforms.uTime.value = time / 1000;

      planeUniforms.uMouse.value.lerp(targetMouse, 0.08);
      pUniforms.uMouse.value.copy(planeUniforms.uMouse.value);
      const direction = morphShape === "kirana" ? -1 : 1;
      camera.position.set(direction * (0.84 * (1 - entry) - 0.94 * exit), 0.28 * (1 - reconstruction), 3.34 + 0.52 * (1 - reconstruction));
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    };
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(rafId);
      if (entry.isIntersecting) rafId = requestAnimationFrame(animate);
    });
    visibility.observe(container);

    return () => {
      disposed = true;
      setReady(false);
      visibility.disconnect();
      cancelAnimationFrame(rafId);
      pointerArea.removeEventListener("pointermove", onPointerMove);
      pointerArea.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("resize", onResize);
      planeGeo.dispose();
      planeMat.dispose();
      pGeo.dispose();
      pMat.dispose();
      if (loadedTexture) loadedTexture.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [screenshot, morphShape, accentHex, progressRef]);

  return (
    <div
      ref={containerRef}
      className="sequence-canvas overflow-hidden"
      style={{ visibility: ready ? "visible" : "hidden" }}
      aria-hidden="true"
    />
  );
}
