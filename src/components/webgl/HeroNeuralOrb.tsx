"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const ORB_VERTEX = /* glsl */ `
  attribute float aScale;
  attribute float aPhase;
  attribute vec3 aColor;

  varying vec3 vColor;
  varying float vAlpha;

  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uMouse;
  uniform float uPixelRatio;

  void main() {
    vColor = aColor;

    // Subtle breathing precision pulse
    float pulse = sin(uTime * 1.1 + aPhase) * 0.025;
    vec3 pos = position * (1.0 + pulse + uScroll * 0.25);
    pos.z += sin(aPhase * 3.0 + uTime) * uScroll * 0.5;

    float rotY = uTime * 0.14 + uMouse.x * 0.45;
    float rotX = uMouse.y * 0.28;

    float cy = cos(rotY);
    float sy = sin(rotY);
    pos = vec3(pos.x * cy - pos.z * sy, pos.y, pos.x * sy + pos.z * cy);

    float cx = cos(rotX);
    float sx = sin(rotX);
    pos = vec3(pos.x, pos.y * cx - pos.z * sx, pos.y * sx + pos.z * cx);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    // Tiny, sharp, individually visible 3D micro-points (never blurry blobs)
    gl_PointSize = clamp(aScale * uPixelRatio * (13.5 / max(-mvPosition.z, 1.5)), 2.15, 4.5);

    vAlpha = (1.0 - smoothstep(2.7, 7.0, -mvPosition.z)) * (0.72 + 0.28 * sin(uTime * 1.6 + aPhase));
  }
`;

const ORB_FRAGMENT = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    // Crisp circular dot with clean anti-aliased edge
    float mask = (1.0 - smoothstep(0.15, 0.5, d));
    gl_FragColor = vec4(vColor, mask * vAlpha);
    #include <colorspace_fragment>
  }
`;

export function HeroNeuralOrb({ closing = false }: { closing?: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobile = window.innerWidth < 768;
    const count = isMobile || navigator.hardwareConcurrency <= 4 ? 8400 : 22000;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      40,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      50
    );
    camera.position.set(0, 0, 4.3);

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

    const dpr = Math.min(window.devicePixelRatio, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    // Group so lines and points rotate identically
    const orbGroup = new THREE.Group();
    scene.add(orbGroup);

    // Sample a tubular surface around a three-fold torus knot.
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);
    const colors = new Float32Array(count * 3);

    const mint = new THREE.Color("#E5F58C");
    const ice = new THREE.Color("#96B455");
    const white = new THREE.Color("#F7F2D7");

    const bands = 64;
    for (let i = 0; i < count; i++) {
      const t = (Math.floor(i / bands) / Math.ceil(count / bands)) * Math.PI * 2;
      const angle = (i % bands) / bands * Math.PI * 2;
      const tube = 0.31 + Math.sin(3 * t) * 0.06;
      const radius = 0.93 + 0.37 * Math.cos(3 * t) + tube * Math.cos(angle);
      const vx = Math.cos(2 * t) * radius;
      const vy = Math.sin(2 * t) * radius;
      const vz = Math.sin(3 * t) * 0.48 + Math.sin(angle) * tube;

      positions[i * 3] = vx;
      positions[i * 3 + 1] = vy;
      positions[i * 3 + 2] = vz;

      scales[i] = i % 17 === 0 ? 0.96 : 0.52;
      phases[i] = (i * 0.37) % (Math.PI * 2);

      const c = i % 3 === 0 ? mint : i % 3 === 1 ? ice : white;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));
    geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
    geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));

    const uniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uPixelRatio: { value: dpr },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader: ORB_VERTEX,
      fragmentShader: ORB_FRAGMENT,
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });

    const points = new THREE.Points(geometry, material);
    orbGroup.add(points);

    // Subtle precision orbital rings
    const ringGeo = new THREE.TorusGeometry(1.56, 0.003, 12, 128);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xe5f58c,
      transparent: true,
      opacity: 0.24,
    });
    const ring1 = new THREE.Mesh(ringGeo, ringMat);
    ring1.rotation.x = Math.PI * 0.38;
    ring1.rotation.y = Math.PI * 0.14;
    scene.add(ring1);

    const ring2Geo = new THREE.TorusGeometry(1.78, 0.0025, 12, 128);
    const ring2Mat = new THREE.MeshBasicMaterial({
      color: 0xb2bf8f,
      transparent: true,
      opacity: 0.16,
    });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.x = -Math.PI * 0.28;
    ring2.rotation.y = -Math.PI * 0.25;
    scene.add(ring2);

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

    const start = performance.now();
    const localSection = container.closest("section, footer");
    let rafId = 0;

    const animate = () => {
      if (!reducedMotion) rafId = requestAnimationFrame(animate);
      const t = reducedMotion ? 0 : (performance.now() - start) / 1000;
      uniforms.uTime.value = t;
      uniforms.uMouse.value.lerp(targetMouse, 0.05);

      const top = localSection?.getBoundingClientRect().top ?? 0;
      const sectionProgress = closing ? top / window.innerHeight : -top / window.innerHeight;
      uniforms.uScroll.value = reducedMotion ? 0 : THREE.MathUtils.clamp(sectionProgress, 0, 1);
      camera.position.z = 5.15 - uniforms.uScroll.value * 0.9;
      orbGroup.rotation.z = -0.25 + uniforms.uScroll.value * 0.9;

      ring1.rotation.z = t * 0.1;
      ring2.rotation.z = -t * 0.08;

      renderer.render(scene, camera);
    };
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(rafId);
      if (entry.isIntersecting) animate();
    });
    visibility.observe(container);

    return () => {
      visibility.disconnect();
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      geometry.dispose();
      material.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      ring2Geo.dispose();
      ring2Mat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [closing]);

  return <div ref={containerRef} className="h-full w-full overflow-hidden" aria-hidden="true" />;
}
