"use client";

/**
 * AmbientBackdrop — the homepage's 3D dust layer, drawn with three.js.
 *
 * A fixed, transparent WebGL canvas is appended to <body> (outside the
 * page-transition wrapper, which would otherwise trap `position: fixed`) and
 * sits between the paper texture and the page content. Three depth layers of
 * soft motes drift upward: tiny far specks, mid-sized ink dust and a handful
 * of huge out-of-focus blooms. Everything is rendered as a single gl.POINTS
 * draw call per layer — no textures, no per-frame allocations.
 *
 * Craft notes:
 *  - Colours are read from the live theme (--accent + a per-theme companion)
 *    and eased on change, so every paper palette gets its own dust.
 *  - Dark themes glow (additive blending); light themes read as ink (normal).
 *  - Pointer & scroll parallax is applied in the vertex shader per depth.
 *  - Respects prefers-reduced-motion (one still frame), quiet mode
 *    (html[data-quiet="true"] fades the layer out and stops the loop), and
 *    pauses while the tab is hidden.
 *  - If WebGL is unavailable the component fails silently — the CSS
 *    ambience underneath stays exactly as it was.
 */

import { useEffect } from "react";
import type * as ThreeNS from "three";
import { DARK_THEMES, THEME_COMPANION } from "@/lib/theme-palette";

const CAMERA_FOV = 50;
const CAMERA_Z = 12;

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uAspect;
  uniform float uTan;
  uniform float uCamZ;
  uniform float uPixelRatio;
  uniform float uSizeScale;
  uniform vec2  uMouse;
  uniform float uScroll;

  attribute vec2  aBase;
  attribute vec2  aVel;
  attribute float aZ;
  attribute float aSize;
  attribute float aPhase;
  attribute float aTwinkle;
  attribute float aTint;

  varying float vTint;
  varying float vTwinkle;

  void main() {
    // 0 = far layer, 1 = closest to the lens
    float depth = clamp((aZ + 12.0) / 18.0, 0.0, 1.0);

    // Drift in normalised screen space, wrapped just outside the frame so
    // motes never pop in view. A slow sway keeps the motion organic.
    vec2 uv = aBase + aVel * uTime;
    uv.x += sin(uTime * (0.15 + aTwinkle * 0.12) + aPhase) * 0.028;
    uv.y += cos(uTime * (0.11 + aTwinkle * 0.08) + aPhase * 1.7) * 0.022;
    uv.y += uScroll * 0.07 * depth;
    uv = mod(uv + 1.25, 2.5) - 1.25;

    float dist = uCamZ - aZ;
    float halfH = uTan * dist;
    float halfW = halfH * uAspect;
    vec2 world = vec2(uv.x * halfW, uv.y * halfH);

    // Pointer parallax — nearer motes lean further than far ones.
    world.x -= uMouse.x * (0.25 + depth * 1.15);
    world.y -= uMouse.y * (0.15 + depth * 0.7);

    gl_Position = projectionMatrix * viewMatrix * vec4(world, aZ, 1.0);
    gl_PointSize = max(1.0, aSize * uSizeScale * (10.0 / dist) * uPixelRatio);

    vTint = aTint;
    vTwinkle = 0.68 + 0.32 * sin(uTime * aTwinkle + aPhase);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform vec3  uColorA;
  uniform vec3  uColorB;
  uniform float uOpacity;
  uniform float uSoftness;

  varying float vTint;
  varying float vTwinkle;

  void main() {
    vec2 p = gl_PointCoord - 0.5;
    float d = length(p);
    if (d > 0.5) discard;

    float shape = smoothstep(0.5, 0.0, d);
    float falloff = pow(shape, uSoftness);
    float alpha = falloff * vTwinkle * uOpacity;
    if (alpha < 0.003) discard;

    vec3 col = mix(uColorA, uColorB, vTint);
    col *= 0.82 + 0.5 * falloff; // hotter core
    gl_FragColor = vec4(col, alpha);
  }
`;

interface LayerSpec {
  /** Particle count on fine-pointer screens / small or coarse-pointer screens. */
  count: [number, number];
  /** Depth range (world z; camera sits at +12). */
  z: [number, number];
  /** Point size range in CSS pixels-ish (attenuated by depth in the shader). */
  size: [number, number];
  /** Upward drift speed in normalised screen heights per second. */
  speed: [number, number];
  /** Sideways drift as a fraction of the upward speed. */
  sway: number;
  /** Twinkle speed range (radians per second). */
  twinkle: [number, number];
  /** Layer opacity on [light, dark] themes. */
  opacity: [number, number];
  /** Higher = tighter bright core with a softer halo. */
  softness: number;
  /** Bias sizes toward the small end of the range. */
  sizeBias: number;
}

const LAYERS: LayerSpec[] = [
  {
    // Far layer: fine ink specks, the bulk of the dust.
    count: [128, 52],
    z: [-12, -1],
    size: [1.7, 4.2],
    speed: [0.006, 0.02],
    sway: 0.4,
    twinkle: [0.3, 1.4],
    opacity: [0.5, 0.78],
    softness: 2.1,
    sizeBias: 1.6,
  },
  {
    // Mid layer: visible motes drifting through the reading plane.
    count: [46, 20],
    z: [-5, 2.5],
    size: [3.2, 8.5],
    speed: [0.004, 0.013],
    sway: 0.55,
    twinkle: [0.35, 1.1],
    opacity: [0.42, 0.6],
    softness: 2.4,
    sizeBias: 1,
  },
  {
    // Near layer: huge out-of-focus blooms for depth of field.
    count: [9, 4],
    z: [1.5, 4.5],
    size: [18, 48],
    speed: [0.002, 0.006],
    sway: 0.6,
    twinkle: [0.2, 0.7],
    opacity: [0.075, 0.11],
    softness: 1.5,
    sizeBias: 1,
  },
];

/** Deterministic PRNG so every visit gets the same considered composition. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function initScene(THREE: typeof ThreeNS, canvas: HTMLCanvasElement): (() => void) | void {
  const root = document.documentElement;

  let renderer: ThreeNS.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      powerPreference: "low-power",
    });
  } catch {
    return; // No WebGL — leave the CSS ambience untouched.
  }
  renderer.setClearColor(0x000000, 0);

  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const smallScreen =
    !finePointer || Math.min(window.innerWidth, window.innerHeight) < 640;
  const maxDpr = smallScreen ? 1.5 : 2;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(CAMERA_FOV, 1, 0.1, 80);
  camera.position.set(0, 0, CAMERA_Z);

  // Uniform objects shared by reference across every layer material.
  const shared = {
    uTime: { value: 26 },
    uAspect: { value: 1 },
    uTan: { value: Math.tan((CAMERA_FOV * Math.PI) / 360) },
    uCamZ: { value: CAMERA_Z },
    uPixelRatio: { value: 1 },
    uMouse: { value: new THREE.Vector2(0, 0) },
    uScroll: { value: 0 },
    uColorA: { value: new THREE.Color("#8a5a36") },
    uColorB: { value: new THREE.Color("#d8a56b") },
  };

  type Layer = {
    points: ThreeNS.Points;
    geometry: ThreeNS.BufferGeometry;
    material: ThreeNS.ShaderMaterial;
    spec: LayerSpec;
  };
  const layers: Layer[] = [];

  const rand = mulberry32(20261224);

  LAYERS.forEach((spec, index) => {
    const count = smallScreen ? spec.count[1] : spec.count[0];
    const base = new Float32Array(count * 2);
    const vel = new Float32Array(count * 2);
    const z = new Float32Array(count);
    const size = new Float32Array(count);
    const phase = new Float32Array(count);
    const twinkle = new Float32Array(count);
    const tint = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Start anywhere in a slightly oversized frame; the shader wraps in [-1.25, 1.25].
      base[i * 2] = (rand() * 2 - 1) * 1.22;
      base[i * 2 + 1] = (rand() * 2 - 1) * 1.22;
      z[i] = lerp(spec.z[0], spec.z[1], rand());

      const speed = lerp(spec.speed[0], spec.speed[1], rand());
      const falling = rand() < 0.12;
      vel[i * 2] = (rand() * 2 - 1) * speed * spec.sway;
      vel[i * 2 + 1] = falling ? -speed * 0.55 : speed * (0.6 + rand() * 0.4);

      size[i] = lerp(spec.size[0], spec.size[1], Math.pow(rand(), spec.sizeBias));
      phase[i] = rand() * Math.PI * 2;
      twinkle[i] = lerp(spec.twinkle[0], spec.twinkle[1], rand());
      tint[i] = Math.pow(rand(), 1.35); // mostly the primary accent
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("aBase", new THREE.BufferAttribute(base, 2));
    geometry.setAttribute("aVel", new THREE.BufferAttribute(vel, 2));
    geometry.setAttribute("aZ", new THREE.BufferAttribute(z, 1));
    geometry.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    geometry.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));
    geometry.setAttribute("aTwinkle", new THREE.BufferAttribute(twinkle, 1));
    geometry.setAttribute("aTint", new THREE.BufferAttribute(tint, 1));

    const material = new THREE.ShaderMaterial({
      uniforms: {
        ...shared,
        uOpacity: { value: spec.opacity[0] },
        uSoftness: { value: spec.softness },
        uSizeScale: { value: 1 },
      },
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });

    const points = new THREE.Points(geometry, material);
    points.frustumCulled = false;
    points.renderOrder = index;
    scene.add(points);

    layers.push({ points, geometry, material, spec });
  });

  // ——— Theme ——————————————————————————————————————————————————————
  const targetColorA = new THREE.Color("#8a5a36");
  const targetColorB = new THREE.Color("#d8a56b");
  const targetOpacity = layers.map((l) => l.spec.opacity[0]);
  let isDarkNow = false;

  const readTheme = (snap: boolean) => {
    const cs = getComputedStyle(root);
    const theme = root.getAttribute("data-theme") || "coffee";
    const dark = DARK_THEMES.has(theme) || cs.colorScheme === "dark";
    const accent = cs.getPropertyValue("--accent").trim() || "#8a5a36";
    const companion = THEME_COMPANION[theme] || cs.getPropertyValue("--accent-pink").trim() || accent;

    targetColorA.set(accent);
    targetColorB.set(companion);
    layers.forEach((layer, i) => {
      targetOpacity[i] = layer.spec.opacity[dark ? 1 : 0];
      if (snap) {
        layer.material.uniforms.uOpacity.value = targetOpacity[i];
        layer.material.blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending;
      }
    });
    isDarkNow = dark;

    if (snap) {
      shared.uColorA.value.copy(targetColorA);
      shared.uColorB.value.copy(targetColorB);
    }
  };

  // ——— Sizing —————————————————————————————————————————————————————
  const resize = () => {
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    shared.uAspect.value = w / h;
    shared.uPixelRatio.value = dpr;
  };

  // ——— Motion state ———————————————————————————————————————————————
  const mouseTarget = new THREE.Vector2(0, 0);
  const mouseCurrent = new THREE.Vector2(0, 0);
  const scrollCurrent = { value: 0 };
  let scrollTarget = 0;
  let elapsed = 26;
  let rafId = 0;
  let lastTs = 0;

  const drawStill = () => {
    // Reduced motion: a single, fully-composed frame (no loop, no pointer drift).
    readTheme(true);
    shared.uTime.value = 26;
    shared.uMouse.value.set(0, 0);
    shared.uScroll.value = 0;
    renderer.render(scene, camera);
  };

  const step = (dt: number) => {
    elapsed = (elapsed + dt) % 3600;
    shared.uTime.value = elapsed;

    const ease = 1 - Math.exp(-dt * 3);
    mouseCurrent.lerp(mouseTarget, ease);
    shared.uMouse.value.copy(mouseCurrent);

    scrollCurrent.value += (scrollTarget - scrollCurrent.value) * (1 - Math.exp(-dt * 4));
    shared.uScroll.value = scrollCurrent.value;

    // Ease toward the active theme's colours and opacities.
    const colorEase = 1 - Math.exp(-dt * 2.6);
    shared.uColorA.value.lerp(targetColorA, colorEase);
    shared.uColorB.value.lerp(targetColorB, colorEase);
    for (let i = 0; i < layers.length; i++) {
      const layer = layers[i];
      const u = layer.material.uniforms.uOpacity;
      u.value += (targetOpacity[i] - u.value) * colorEase;
      const wantAdditive = isDarkNow ? THREE.AdditiveBlending : THREE.NormalBlending;
      if (layer.material.blending !== wantAdditive) layer.material.blending = wantAdditive;
    }
  };

  const isQuiet = () => root.dataset.quiet === "true";
  const isHidden = () => document.hidden;

  const frame = (ts: number) => {
    rafId = 0;
    if (reducedMotion || isQuiet() || isHidden()) return;
    const dt = lastTs ? Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000)) : 0.016;
    lastTs = ts;
    step(dt);
    renderer.render(scene, camera);
    rafId = requestAnimationFrame(frame);
  };

  const stop = () => {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    lastTs = 0;
  };

  const start = () => {
    if (reducedMotion) {
      stop();
      drawStill();
      return;
    }
    if (rafId || isQuiet() || isHidden()) return;
    lastTs = 0;
    rafId = requestAnimationFrame(frame);
  };

  const syncCanvasVisibility = () => {
    canvas.style.opacity = isQuiet() ? "0" : "1";
  };

  // ——— Events —————————————————————————————————————————————————————
  const onResize = () => {
    resize();
    if (reducedMotion) drawStill();
    else if (!rafId) renderer.render(scene, camera);
  };

  const onPointerMove = (e: PointerEvent) => {
    if (reducedMotion || e.pointerType === "touch") return;
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    mouseTarget.set((e.clientX / w) * 2 - 1, -((e.clientY / h) * 2 - 1));
  };

  const onPointerReset = () => mouseTarget.set(0, 0);

  const onScroll = () => {
    scrollTarget = Math.min(30, window.scrollY / Math.max(1, window.innerHeight));
  };

  const onVisibility = () => {
    if (isHidden()) stop();
    else start();
  };

  // Theme attribute (and quiet flag) changes arrive on <html>.
  const observer = new MutationObserver((records) => {
    for (const record of records) {
      if (record.attributeName === "data-theme") {
        if (reducedMotion) drawStill();
        else readTheme(false);
      } else if (record.attributeName === "data-quiet") {
        syncCanvasVisibility();
        if (isQuiet()) stop();
        else start();
      }
    }
  });

  // ——— Boot ———————————————————————————————————————————————————————
  resize();
  readTheme(reducedMotion);
  onScroll();
  scrollCurrent.value = scrollTarget;
  syncCanvasVisibility();
  observer.observe(root, { attributes: true, attributeFilter: ["data-theme", "data-quiet"] });
  window.addEventListener("resize", onResize);
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerout", onPointerReset, { passive: true });
  window.addEventListener("blur", onPointerReset);
  window.addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);

  if (reducedMotion) {
    drawStill();
  } else {
    // First frame before fading in so the canvas never flashes empty.
    step(0);
    renderer.render(scene, camera);
    start();
  }

  return () => {
    stop();
    observer.disconnect();
    window.removeEventListener("resize", onResize);
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerout", onPointerReset);
    window.removeEventListener("blur", onPointerReset);
    window.removeEventListener("scroll", onScroll);
    document.removeEventListener("visibilitychange", onVisibility);
    for (const layer of layers) {
      layer.geometry.dispose();
      layer.material.dispose();
    }
    renderer.dispose();
    renderer.forceContextLoss();
  };
}

export default function AmbientBackdrop() {
  useEffect(() => {
    const canvas = document.createElement("canvas");
    canvas.className = "home-ambient-canvas";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);

    let disposed = false;
    let cleanup: (() => void) | void;

    // Lazy-load three.js after paint so it never competes with first render.
    import("three")
      .then((THREE) => {
        if (disposed) return;
        cleanup = initScene(THREE, canvas);
      })
      .catch(() => {
        /* three failed to load — the CSS ambience stays as-is */
      });

    return () => {
      disposed = true;
      cleanup?.();
      canvas.remove();
    };
  }, []);

  return null;
}
