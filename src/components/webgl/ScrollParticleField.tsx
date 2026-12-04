"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const vertex = /* glsl */ `
  uniform vec3 uCenter;
  uniform float uSpread;
  uniform float uFrame;
  uniform float uSize;
  uniform float uRatio;
  uniform float uOpacity;
  uniform float uFrom;
  uniform float uTo;
  uniform float uMix;
  uniform vec2 uPointer;
  attribute vec3 aSeed;
  varying float vLight;
  varying float vHue;

  const float TAU = 6.2831853;

  vec3 shape(float chapter, vec3 seed, vec3 cloud) {
    float angle = seed.x * TAU;
    float lane = seed.y * 2.0 - 1.0;
    if (chapter == 1.0) {
      float track = floor(seed.y * 5.0) - 2.0;
      float envelope = (0.044 + 0.11 * abs(sin(angle * 3.8) * cos(angle * 1.9)));
      return vec3((seed.x - 0.5) * 3.1, track * 0.25 + sin(angle * 67.0) * envelope * seed.z, 0.3 * sin(angle + track));
    }
    if (chapter == 2.0) {
      vec2 cell = floor(seed.xy * vec2(7.0, 4.0)) - vec2(3.0, 1.5);
      vec2 corner = sign(fract(seed.xy * vec2(7.0, 4.0)) - 0.5);
      vec2 edge = mix(corner, cloud.xy, step(seed.z, 0.49));
      return vec3(cell * vec2(0.35, 0.30) + edge * 0.12, cloud.z * 0.38 - cell.y * 0.26);
    }
    if (chapter == 3.0) {
      return vec3((seed.x - 0.5) * 2.65, lane * 0.89,
        sin(angle * 2.0 + lane * 4.0 + uFrame * 0.55) * 0.20);
    }
    if (chapter == 4.0) {
      float line = floor(seed.y * 12.0);
      return vec3(seed.x * (1.38 + sin(line * 2.4) * 0.65) - 0.86,
        (line - 5.5) * 0.14 + cloud.y * 0.019, sin(line + angle) * 0.16);
    }
    float twist = seed.y * TAU;
    float radius = 0.79 + 0.24 * cos(angle * 3.0) + cos(twist) * 0.19;
    if (chapter >= 5.0) radius = 0.66 + cos(twist) * 0.24 + sin(angle * 5.0) * 0.16;
    return vec3(cos(angle * 2.0) * radius, sin(angle * 2.0) * radius,
      sin(angle * 3.0) * 0.5 + sin(twist) * 0.19);
  }

  void main() {
    vec3 source = shape(uFrom, aSeed, position);
    vec3 target = shape(uTo, aSeed, position);
    vec3 local = mix(source, target, uMix);
    float angle = (aSeed.y - 0.38) * 2.7 * uSpread + sin(uFrame * 0.42) * 0.19;
    mat2 spin = mat2(cos(angle), sin(angle), -sin(angle), cos(angle));
    float stream = aSeed.x * TAU;
    vec2 wake = vec2(
      position.x * 0.94 + sin(stream * 2.0 + position.z * 4.1) * 0.53,
      position.y * 0.61 + cos(stream * 1.35 - position.z * 4.3) * 0.45
    );
    local.xy = spin * local.xy + wake * uSpread * (0.54 + aSeed.z * 1.12);
    local.z += position.z * uSpread;
    local.xy += uPointer * local.z * 0.16;
    vec4 view = modelViewMatrix * vec4(uCenter + local * uSize, 1.0);
    gl_Position = projectionMatrix * view;
    float core = step(0.992, aSeed.z) * (1.0 - uSpread * 0.55);
    gl_PointSize = clamp(uRatio * (1.15 + aSeed.z * aSeed.z * 3.4 + core * 10.0)
      * (0.94 + local.z * 0.18), 1.0, 16.0);
    vLight = uOpacity * (0.31 + 0.69 * aSeed.z * aSeed.z)
      * (0.84 + 0.16 * cos(uFrame * 1.4 + aSeed.y * 15.0));
    vHue = aSeed.x;
  }
`;

const fragment = /* glsl */ `
  varying float vLight;
  varying float vHue;
  uniform vec3 uColor;
  uniform vec3 uHighlight;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float glow = (1.0 - smoothstep(0.18, 0.5, d));
    vec3 tint = mix(uColor, uHighlight, smoothstep(0.71, 1.0, vHue));
    tint = mix(tint, vec3(1.0, 0.58, 0.24), step(0.97, vHue));
    gl_FragColor = vec4(tint, vLight * glow);
    #include <colorspace_fragment>
  }
`;

export function ScrollParticleField() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = host.current;
    if (!container) return;
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");

    function mount() {
      if (!container || !motion.matches) return;
      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false });
      } catch {
        return;
      }

      const scene = new THREE.Scene();
      const camera = new THREE.OrthographicCamera();
      camera.position.z = 2000;
      camera.far = 4000;
      const count = window.innerWidth < 850 ? 3000 : navigator.hardwareConcurrency <= 4 ? 6200 : 12500;
      const positions = new Float32Array(count * 3);
      const seeds = new Float32Array(count * 3);
      let seed = 62;
      const random = () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return seed / 4294967296;
      };

      for (let index = 0; index < count; index++) {
        const angle = random() * Math.PI * 2;
        const depth = random() * 2 - 1;
        const radius = Math.sqrt(1 - depth * depth) * (0.24 + 0.76 * Math.cbrt(random()));
        positions.set([Math.cos(angle) * radius, Math.sin(angle) * radius, depth], index * 3);
        seeds.set([random(), random(), random()], index * 3);
      }

      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 3));
      const uniforms = {
        uCenter: { value: new THREE.Vector3() },
        uSpread: { value: 0 },
        uFrom: { value: 0 },
        uTo: { value: 0 },
        uMix: { value: 0 },
        uPointer: { value: new THREE.Vector2() },
        uFrame: { value: 0 },
        uSize: { value: 180 },
        uRatio: { value: 1 },
        uOpacity: { value: 0 },
        uColor: { value: new THREE.Color("#66f5a4") },
        uHighlight: { value: new THREE.Color("#e3ffd0") },
      };
      const material = new THREE.ShaderMaterial({
        uniforms, vertexShader: vertex, fragmentShader: fragment,
        transparent: true, blending: THREE.NormalBlending, depthWrite: false,
      });
      const cloud = new THREE.Points(geometry, material);
      cloud.frustumCulled = false;
      scene.add(cloud);
      container.appendChild(renderer.domElement);

      const marks = Array.from(document.querySelectorAll<HTMLElement>("[data-vfx-anchor]"));
      const pointer = new THREE.Vector2();
      const movePointer = (event: PointerEvent) => {
        pointer.set(event.clientX / width * 2 - 1, 1 - event.clientY / height * 2);
      };
      let width = 0;
      let height = 0;
      let anchors: number[] = [];

      const measure = () => {
        anchors = marks.map((mark) => {
          const bounds = mark.getBoundingClientRect();
          return bounds.top + window.scrollY + bounds.height * 0.5;
        });
      };
      const resize = () => {
        width = container.clientWidth;
        height = container.clientHeight;
        camera.left = -width / 2;
        camera.right = width / 2;
        camera.top = height / 2;
        camera.bottom = -height / 2;
        camera.updateProjectionMatrix();
        const ratio = Math.min(devicePixelRatio, width < 850 ? 1 : 1.25);
        renderer.setPixelRatio(ratio);
        renderer.setSize(width, height, false);
        uniforms.uRatio.value = ratio;
        measure();
      };
      resize();
      const observer = new ResizeObserver(measure);
      for (const mark of marks) observer.observe(mark);

      const scenePositions = [
        [0.76, 0.48], [0.70, 0.31], [0.29, 0.30], [0.72, 0.33],
        [0.30, 0.31], [0.72, 0.52], [0.76, 0.49],
      ];
      let frame = 0;
      let lastFrame = -Infinity;
      const render = (time: number) => {
        frame = requestAnimationFrame(render);
        if (!anchors.length || time - lastFrame < 15) return;
        lastFrame = time;
        const scroll = window.scrollY + height * 0.55;
        const next = anchors.findIndex((anchor) => anchor > scroll);
        const to = next === -1 ? anchors.length - 1 : next;
        const from = Math.max(0, to - 1);
        const phase = from === to ? 0 : THREE.MathUtils.smoothstep(scroll, anchors[from], anchors[to]);
        // The envelope depends on position alone, so reversing scroll retraces the same path.
        const burst = Math.sin(Math.PI * phase);
        const direction = to % 2 === 0 ? 1 : -1;
        const compact = width < 850;
        const x = THREE.MathUtils.lerp(scenePositions[from][0], scenePositions[to][0], phase);
        const y = THREE.MathUtils.lerp(scenePositions[from][1], scenePositions[to][1], phase);
        uniforms.uCenter.value.set(
          width * ((x - 0.5) * (compact ? 0.7 : 1) + direction * 0.08 * burst),
          height * (0.5 - y - 0.15 * burst),
          0
        );
        uniforms.uFrom.value = from;
        uniforms.uTo.value = to;
        uniforms.uMix.value = phase;
        uniforms.uSpread.value = burst;
        uniforms.uFrame.value = time * 0.001;
        uniforms.uPointer.value.lerp(pointer, 0.075);
        uniforms.uSize.value = Math.min(width * (compact ? 0.26 : 0.205), height * 0.29) * (0.90 + burst * 0.33);
        uniforms.uOpacity.value = (0.22 + burst * 0.62) * (compact ? 0.63 : 1);
        renderer.render(scene, camera);
      };

      const visibility = () => {
        cancelAnimationFrame(frame);
        if (!document.hidden) frame = requestAnimationFrame(render);
      };
      visibility();
      document.addEventListener("visibilitychange", visibility);
      window.addEventListener("resize", resize);
      window.addEventListener("pointermove", movePointer, { passive: true });
      return () => {
        cancelAnimationFrame(frame);
        document.removeEventListener("visibilitychange", visibility);
        window.removeEventListener("resize", resize);
        window.removeEventListener("pointermove", movePointer);
        observer.disconnect();
        geometry.dispose();
        material.dispose();
        renderer.dispose();
        renderer.forceContextLoss();
        renderer.domElement.remove();
      };
    }

    let cleanup = mount();
    const update = () => {
      cleanup?.();
      cleanup = mount();
    };
    motion.addEventListener("change", update);
    return () => {
      motion.removeEventListener("change", update);
      cleanup?.();
    };
  }, []);

  return <div ref={host} className="scroll-particle-field" aria-hidden="true" />;
}
