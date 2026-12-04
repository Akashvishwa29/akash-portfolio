"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

interface ProjectMorphCanvasProps {
  progressRef: React.MutableRefObject<number>;
}

const MORPH_VERTEX = /* glsl */ `
  attribute vec3 aPos0;
  attribute vec3 aPos1;
  attribute vec3 aPos2;
  attribute vec3 aRandom;
  attribute float aScale;
  attribute float aPhase;

  varying float vAlpha;
  varying float vMix;
  varying float vDissolve;

  uniform float uTime;
  uniform float uProgress;
  uniform vec2 uMouse;
  uniform float uPixelRatio;

  // Lightweight 3D curl-like turbulence
  vec3 turbulence(vec3 p, float t) {
    return vec3(
      sin(p.y * 2.1 + t * 1.3) * cos(p.z * 1.7 - t),
      cos(p.z * 2.3 + t * 1.1) * sin(p.x * 1.9 + t),
      sin(p.x * 2.0 - t * 1.4) * cos(p.y * 1.8 + t)
    );
  }

  void main() {
    float p = clamp(uProgress, 0.0, 2.0);
    vec3 basePos;
    float localT;

    if (p <= 1.0) {
      localT = p;
      float smoothT = smoothstep(0.08, 0.92, localT);
      basePos = mix(aPos0, aPos1, smoothT);
    } else {
      localT = p - 1.0;
      float smoothT = smoothstep(0.08, 0.92, localT);
      basePos = mix(aPos1, aPos2, smoothT);
    }

    // Dissolve peak during transition between projects
    float dissolve = sin(localT * 3.14159265);
    dissolve = pow(dissolve, 1.35);

    vec3 swirl = turbulence(basePos + aRandom * 1.4, uTime) * (1.85 * dissolve);
    vec3 explode = aRandom * (2.2 * dissolve);

    // Subtle idle breathing & orbital drift when settled
    vec3 idle = vec3(
      sin(uTime * 0.8 + aPhase) * 0.035,
      cos(uTime * 0.9 + aPhase * 1.3) * 0.035,
      sin(uTime * 0.7 + aPhase * 0.7) * 0.035
    );

    vec3 pos = basePos + swirl + explode + idle;

    // Gentle 3D camera-like mouse parallax
    float rotY = uMouse.x * 0.22 + sin(uTime * 0.25) * 0.06;
    float rotX = uMouse.y * 0.14;

    float cy = cos(rotY);
    float sy = sin(rotY);
    pos = vec3(pos.x * cy - pos.z * sy, pos.y, pos.x * sy + pos.z * cy);

    float cx = cos(rotX);
    float sx = sin(rotX);
    pos = vec3(pos.x, pos.y * cx - pos.z * sx, pos.y * sx + pos.z * cx);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float sizeBoost = 1.0 + dissolve * 0.85;
    gl_PointSize = aScale * sizeBoost * uPixelRatio * (165.0 / max(-mvPosition.z, 1.2));

    vMix = p * 0.5;
    vDissolve = dissolve;
    vAlpha = smoothstep(10.0, 2.0, -mvPosition.z) * (0.62 + 0.38 * dissolve);
  }
`;

const MORPH_FRAGMENT = /* glsl */ `
  varying float vAlpha;
  varying float vMix;
  varying float vDissolve;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float glow = pow(1.0 - d * 2.0, 2.0);

    vec3 mint = vec3(0.204, 0.827, 0.600);
    vec3 ice  = vec3(0.490, 0.827, 0.988);
    vec3 pure = vec3(0.94, 0.97, 1.0);

    vec3 col = mix(mint, ice, smoothstep(0.15, 0.85, vMix));
    col = mix(col, pure, vDissolve * 0.45);

    gl_FragColor = vec4(col, glow * vAlpha);
  }
`;

export function ProjectMorphCanvas({ progressRef }: ProjectMorphCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobile = window.innerWidth < 1024;
    const count = isMobile ? 2200 : 5200;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      50
    );
    camera.position.set(0, 0, 5.8);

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

    const dpr = Math.min(window.devicePixelRatio, 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const xOffset = isMobile ? 0 : 1.72;

    const pos0 = new Float32Array(count * 3); // Clipzy AI: Vertical 9:16 Frame + Waveform Helix (Right)
    const pos1 = new Float32Array(count * 3); // Kirana AI: Isometric Inventory Matrix (Left)
    const pos2 = new Float32Array(count * 3); // Tryons: Flowing Cloth Wave + Pose Constellation (Right)
    const randoms = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const u = i / count;

      // --- SHAPE 0: Clipzy AI (Right side: +xOffset) ---
      if (i % 3 === 0) {
        // 9:16 vertical cinema frame perimeter + grid
        const edge = i % 4;
        const t = (Math.random() - 0.5) * 2;
        const w = 1.05;
        const h = 1.75;
        let px = 0;
        let py = 0;
        if (edge === 0) {
          px = t * w;
          py = h;
        } else if (edge === 1) {
          px = t * w;
          py = -h;
        } else if (edge === 2) {
          px = -w;
          py = t * h;
        } else {
          px = w;
          py = t * h;
        }
        pos0[i3] = xOffset + px + (Math.random() - 0.5) * 0.14;
        pos0[i3 + 1] = py + (Math.random() - 0.5) * 0.14;
        pos0[i3 + 2] = (Math.random() - 0.5) * 0.45;
      } else {
        // Spiraling audio/video waveform helix
        const angle = u * Math.PI * 14;
        const rad = 0.65 + 0.55 * Math.sin(u * Math.PI * 3);
        pos0[i3] = xOffset + Math.cos(angle) * rad;
        pos0[i3 + 1] = (u - 0.5) * 3.1;
        pos0[i3 + 2] = Math.sin(angle) * rad;
      }

      // --- SHAPE 1: Kirana AI (Left side: -xOffset) ---
      // Structured 3D isometric inventory cube / ledger matrix
      const gridSide = 17;
      const gx = (i % gridSide) / (gridSide - 1) - 0.5;
      const gy = (Math.floor(i / gridSide) % gridSide) / (gridSide - 1) - 0.5;
      const gz = (Math.floor(i / (gridSide * gridSide)) % 18) / 17 - 0.5;
      const cubeVec = new THREE.Vector3(gx * 2.2, gy * 2.2, gz * 2.2);
      cubeVec.applyEuler(new THREE.Euler(0.45, 0.65, 0.12));
      pos1[i3] = -xOffset + cubeVec.x + (Math.random() - 0.5) * 0.05;
      pos1[i3 + 1] = cubeVec.y + (Math.random() - 0.5) * 0.05;
      pos1[i3 + 2] = cubeVec.z + (Math.random() - 0.5) * 0.05;

      // --- SHAPE 2: Tryons (Right side: +xOffset) ---
      // Flowing 3D cloth / garment wave surface
      const cx = (Math.random() - 0.5) * 2.7;
      const cy = (Math.random() - 0.5) * 2.9;
      const cz = Math.sin(cx * 2.4 + cy * 1.5) * 0.55 + Math.cos(cy * 2.1) * 0.32;
      pos2[i3] = xOffset + cx;
      pos2[i3 + 1] = cy;
      pos2[i3 + 2] = cz;

      // Random scatter vector
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 0.6 + Math.random() * 1.4;
      randoms[i3] = Math.sin(phi) * Math.cos(theta) * r;
      randoms[i3 + 1] = Math.sin(phi) * Math.sin(theta) * r;
      randoms[i3 + 2] = Math.cos(phi) * r;

      scales[i] = 0.7 + Math.random() * 1.35;
      phases[i] = Math.random() * Math.PI * 2;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(pos0, 3));
    geometry.setAttribute("aPos0", new THREE.BufferAttribute(pos0, 3));
    geometry.setAttribute("aPos1", new THREE.BufferAttribute(pos1, 3));
    geometry.setAttribute("aPos2", new THREE.BufferAttribute(pos2, 3));
    geometry.setAttribute("aRandom", new THREE.BufferAttribute(randoms, 3));
    geometry.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));
    geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));

    const uniforms = {
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uPixelRatio: { value: dpr },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader: MORPH_VERTEX,
      fragmentShader: MORPH_FRAGMENT,
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    const targetMouse = new THREE.Vector2(0, 0);
    const onPointerMove = (e: PointerEvent) => {
      targetMouse.x = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      targetMouse.y = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", onResize);

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      uniforms.uTime.value = reducedMotion ? 0 : clock.getElapsedTime();
      uniforms.uProgress.value += (progressRef.current - uniforms.uProgress.value) * 0.12;
      uniforms.uMouse.value.lerp(targetMouse, 0.05);

      renderer.render(scene, camera);
    };
    animate();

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
  }, [progressRef]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none h-full w-full"
    />
  );
}
