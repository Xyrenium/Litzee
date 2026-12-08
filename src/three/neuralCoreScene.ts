import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createBrainCircuitCore } from './brainCircuitBuilder';

export interface NeuralCoreController {
  setScrollProgress: (progress: number) => void;
  setPointerNormalized: (nx: number, ny: number) => void;
  setActivePillar: (pillar: number) => void;
  dispose: () => void;
}

export interface NeuralCoreCallbacks {
  onContextLost?: () => void;
  onContextRestored?: () => void;
}

// Pre-allocated math helpers for zero-GC render loop
const _targetCamPos = new THREE.Vector3();
const _targetLookAt = new THREE.Vector3();
const _currentLookAt = new THREE.Vector3(0, 0, 0);
const _cursorWorld = new THREE.Vector3();
const _rayDir = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

const PARTICLE_VERTEX_SHADER = /* glsl */ `
  attribute vec3 aCohesive;
  attribute vec3 aAcoustic;
  attribute vec3 aGraph;
  attribute vec3 aPresence;
  attribute float aSeed;
  attribute float aScale;

  uniform float uTime;
  uniform float uScrollMorph;
  uniform float uWeightAcoustic;
  uniform float uWeightGraph;
  uniform float uWeightPresence;
  uniform float uPixelRatio;
  uniform vec3 uCursorPos;
  uniform float uCursorActive;
  uniform float uReducedMotion;

  varying float vWarmth;
  varying float vAlpha;
  varying float vSeed;

  void main() {
    float motion = 1.0 - uReducedMotion;

    // Base cloud -> cohesive neural silhouette driven by scroll
    vec3 basePos = mix(position, aCohesive, uScrollMorph);

    // Blend interactive pillar formations
    float pillarSum = clamp(uWeightAcoustic + uWeightGraph + uWeightPresence, 0.0, 1.0);
    vec3 pillarPos =
      aAcoustic * uWeightAcoustic +
      aGraph * uWeightGraph +
      aPresence * uWeightPresence;

    vec3 targetPos = mix(basePos, pillarPos, pillarSum);

    // Organic breathing & gentle suspended drift
    float phase = aSeed * 6.2831853;
    float breath = sin(uTime * 0.65 + phase) * 0.09 * motion;
    vec3 radialDir = normalize(targetPos + vec3(0.0001));
    targetPos += radialDir * breath;

    targetPos.x += cos(uTime * 0.35 + phase * 1.3) * 0.06 * motion;
    targetPos.y += sin(uTime * 0.42 + phase * 0.9) * 0.06 * motion;
    targetPos.z += sin(uTime * 0.31 + phase * 1.7) * 0.06 * motion;

    // Cursor gravitational ripple & local luminescence
    vec3 toCursor = uCursorPos - targetPos;
    float dist = length(toCursor);
    float influence = exp(-dist * 0.48) * uCursorActive * motion;
    float ripple = sin(dist * 2.8 - uTime * 3.2) * 0.14 * influence;

    targetPos += normalize(toCursor + vec3(0.0001)) * (influence * 0.42 + ripple);

    vec4 mvPosition = modelViewMatrix * vec4(targetPos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    // Perspective-correct particle size
    float baseSize = mix(15.0, 32.0, aScale) * (1.0 + influence * 0.75);
    gl_PointSize = clamp(baseSize * uPixelRatio / max(-mvPosition.z, 1.2), 1.5, 26.0);

    vWarmth = clamp(0.25 + 0.55 * aSeed + influence * 0.7 + pillarSum * 0.2, 0.0, 1.0);
    float depthFade = smoothstep(22.0, 3.0, -mvPosition.z);
    vAlpha = clamp((0.38 + 0.52 * aScale + influence * 0.35) * depthFade, 0.12, 0.96);
    vSeed = aSeed;
  }
`;

const PARTICLE_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  varying float vWarmth;
  varying float vAlpha;
  varying float vSeed;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    // Soft bioluminescent radial falloff with incandescent center
    float core = exp(-d * d * 24.0);
    float halo = smoothstep(0.5, 0.05, d) * 0.55;
    float intensity = core + halo;

    vec3 deepBurnt = vec3(1.0, 0.333, 0.0);      // #FF5500
    vec3 warmAmber = vec3(1.0, 0.482, 0.0);      // #FF7B00
    vec3 softHighlight = vec3(1.0, 0.702, 0.4);  // #FFB366
    vec3 ivorySpark = vec3(0.953, 0.937, 0.918); // #F3EFEA

    float shimmer = 0.5 + 0.5 * sin(uTime * 1.4 + vSeed * 18.0);
    vec3 baseCol = mix(deepBurnt, warmAmber, vWarmth);
    vec3 col = mix(baseCol, softHighlight, core * 0.8 + shimmer * 0.18);
    col = mix(col, ivorySpark, pow(core, 2.2) * 0.65);

    gl_FragColor = vec4(col, intensity * vAlpha);
  }
`;

const FILAMENT_VERTEX_SHADER = /* glsl */ `
  attribute float aProgress;
  attribute float aLineSeed;

  uniform float uTime;
  uniform float uReducedMotion;

  varying float vProgress;
  varying float vLineSeed;
  varying float vPulse;

  void main() {
    float motion = 1.0 - uReducedMotion;
    vec3 pos = position;
    float wave = sin(uTime * 0.55 + aLineSeed * 6.2831 + aProgress * 3.1415) * 0.055 * motion;
    pos += normalize(pos + vec3(0.0001)) * wave;

    vProgress = aProgress;
    vLineSeed = aLineSeed;
    vPulse = fract(uTime * (0.22 + aLineSeed * 0.18) + aLineSeed * 3.7);

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FILAMENT_FRAGMENT_SHADER = /* glsl */ `
  uniform float uIntensity;
  varying float vProgress;
  varying float vLineSeed;
  varying float vPulse;

  void main() {
    // Travelling synaptic spark along filament
    float distToPulse = abs(vProgress - vPulse);
    float spark = exp(-distToPulse * 14.0);

    vec3 filamentColor = vec3(1.0, 0.36, 0.02);
    vec3 sparkColor = vec3(1.0, 0.76, 0.46);
    vec3 col = mix(filamentColor, sparkColor, spark);

    float edgeFade = sin(vProgress * 3.14159265);
    float alpha = (0.08 + spark * 0.42) * edgeFade * uIntensity;

    gl_FragColor = vec4(col, alpha);
  }
`;

const RING_SHADER_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const RING_SHADER_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  uniform float uPhase;
  varying vec2 vUv;

  void main() {
    float angle = vUv.x * 6.2831853;
    float radial = abs(vUv.y - 0.5) * 2.0;
    float band = exp(-radial * radial * 8.0);
    float arc = 0.45 + 0.55 * sin(angle * 2.0 - uTime * 0.45 + uPhase);

    vec3 col = mix(vec3(1.0, 0.333, 0.0), vec3(1.0, 0.702, 0.4), band * arc);
    gl_FragColor = vec4(col, band * arc * uOpacity);
  }
`;

export function createNeuralCoreScene(
  container: HTMLElement,
  callbacks: NeuralCoreCallbacks = {}
): NeuralCoreController {
  const isSoftwareGl = detectSoftwareWebGL();
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;
  const pixelRatio = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050505);
  scene.fog = new THREE.FogExp2(0x050505, 0.032);

  const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 100);
  camera.position.set(0, 0.15, 11.4);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
    alpha: false,
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(pixelRatio);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';

  container.appendChild(renderer.domElement);

  // Studio environment reflection for metallic obsidian gimbal rings
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envRenderTarget = pmremGenerator.fromScene(roomEnv, 0.04);
  scene.environment = envRenderTarget.texture;
  roomEnv.dispose();
  pmremGenerator.dispose();

  // Warm/cool atmospheric lighting for gimbal rings
  const keyLight = new THREE.PointLight(0xff6b1a, 24, 30, 1.6);
  keyLight.position.set(3.2, 2.4, 4.5);
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(0xffb366, 16, 28, 1.5);
  rimLight.position.set(-4.2, -2.0, -3.5);
  scene.add(rimLight);

  const hemiLight = new THREE.HemisphereLight(0x2a2433, 0x050505, 0.65);
  scene.add(hemiLight);

  const coreGroup = new THREE.Group();
  scene.add(coreGroup);

  // =========================================================================
  // 1. 4,200 Neural Dust Particles with 5 Morph Geometries
  // =========================================================================
  const PARTICLE_COUNT = 4200;
  const posCloud = new Float32Array(PARTICLE_COUNT * 3);
  const posCohesive = new Float32Array(PARTICLE_COUNT * 3);
  const posAcoustic = new Float32Array(PARTICLE_COUNT * 3);
  const posGraph = new Float32Array(PARTICLE_COUNT * 3);
  const posPresence = new Float32Array(PARTICLE_COUNT * 3);
  const seeds = new Float32Array(PARTICLE_COUNT);
  const scales = new Float32Array(PARTICLE_COUNT);

  // Graph hubs for Episodic Memory Graph morph
  const GRAPH_HUBS = 14;
  const hubs: THREE.Vector3[] = [];
  for (let h = 0; h < GRAPH_HUBS; h++) {
    const phi = Math.acos(1 - (2 * (h + 0.5)) / GRAPH_HUBS);
    const theta = Math.PI * (1 + Math.sqrt(5)) * h;
    const rad = 2.45 + (seededRandom(h * 19.3) - 0.5) * 0.9;
    hubs.push(
      new THREE.Vector3(
        rad * Math.sin(phi) * Math.cos(theta),
        rad * Math.cos(phi) * 0.86,
        rad * Math.sin(phi) * Math.sin(theta)
      )
    );
  }

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const i3 = i * 3;
    const s1 = seededRandom(i * 1.17 + 1);
    const s2 = seededRandom(i * 2.31 + 2);
    const s3 = seededRandom(i * 3.73 + 3);
    const s4 = seededRandom(i * 5.11 + 4);
    seeds[i] = s1;
    scales[i] = s2;

    // State 0: Organic floating dust cloud cradling the central brain circuit
    const u = s1 * 2 - 1;
    const theta = s2 * Math.PI * 2;
    const rBase = 1.95 + Math.pow(s3, 0.6) * 3.05;
    const sinPhi = Math.sqrt(Math.max(0, 1 - u * u));
    posCloud[i3] = rBase * sinPhi * Math.cos(theta);
    posCloud[i3 + 1] = rBase * u * 0.9;
    posCloud[i3 + 2] = rBase * sinPhi * Math.sin(theta);

    // State 1: Cohesive Neural Silhouette (dual-lobe organic cortex shell)
    const goldenTheta = Math.PI * (1 + Math.sqrt(5)) * i;
    const goldenPhi = Math.acos(1 - (2 * (i + 0.5)) / PARTICLE_COUNT);
    const lobeSide = i % 2 === 0 ? 1 : -1;
    const lobeFold = 1 + 0.14 * Math.sin(goldenPhi * 4) * Math.cos(goldenTheta * 3);
    const rCortex = (2.15 + (s4 - 0.5) * 0.35) * lobeFold;
    posCohesive[i3] = rCortex * Math.sin(goldenPhi) * Math.cos(goldenTheta) * 0.88 + lobeSide * 0.24;
    posCohesive[i3 + 1] = rCortex * Math.cos(goldenPhi) * 0.82;
    posCohesive[i3 + 2] = rCortex * Math.sin(goldenPhi) * Math.sin(goldenTheta) * 1.08;

    // State 2 (Pillar 01): Acoustic & Linguistic Imprinting (harmonic standing wave rings)
    const ringIndex = i % 5;
    const ringRadius = 1.35 + ringIndex * 0.56;
    const ringAngle = (i / PARTICLE_COUNT) * Math.PI * 24 + s1 * 0.4;
    const harmonicAmp = 0.26 * Math.sin(ringAngle * (3 + ringIndex));
    const tilt = (ringIndex - 2) * 0.22;
    const ax = (ringRadius + (s3 - 0.5) * 0.16) * Math.cos(ringAngle);
    const az = (ringRadius + (s3 - 0.5) * 0.16) * Math.sin(ringAngle);
    posAcoustic[i3] = ax;
    posAcoustic[i3 + 1] = harmonicAmp + az * Math.sin(tilt) + (s4 - 0.5) * 0.12;
    posAcoustic[i3 + 2] = az * Math.cos(tilt);

    // State 3 (Pillar 02): Episodic Memory Graph (clustered geodesic nodes & bridges)
    const hubA = hubs[i % GRAPH_HUBS];
    const hubB = hubs[(i * 7 + 3) % GRAPH_HUBS];
    if (s4 < 0.55) {
      // Dense node cluster around hubA
      const clusterR = Math.pow(s3, 1.5) * 0.65;
      posGraph[i3] = hubA.x + clusterR * sinPhi * Math.cos(theta);
      posGraph[i3 + 1] = hubA.y + clusterR * u;
      posGraph[i3 + 2] = hubA.z + clusterR * sinPhi * Math.sin(theta);
    } else {
      // Bridge thread between hubA and hubB
      const t = s3;
      posGraph[i3] = THREE.MathUtils.lerp(hubA.x, hubB.x, t) + (s1 - 0.5) * 0.1;
      posGraph[i3 + 1] = THREE.MathUtils.lerp(hubA.y, hubB.y, t) + (s2 - 0.5) * 0.1;
      posGraph[i3 + 2] = THREE.MathUtils.lerp(hubA.z, hubB.z, t) + (s4 - 0.5) * 0.1;
    }

    // State 4 (Pillar 03): Continuous Presence (intertwined ascending consciousness ribbon)
    const tHelix = (i / PARTICLE_COUNT) * 2 - 1; // -1 to 1
    const strand = i % 2 === 0 ? 0 : Math.PI;
    const helixAngle = tHelix * Math.PI * 3.5 + strand;
    const helixR = 1.65 * (1 - Math.abs(tHelix) * 0.28) + (s3 - 0.5) * 0.34;
    posPresence[i3] = helixR * Math.cos(helixAngle);
    posPresence[i3 + 1] = tHelix * 2.85 + (s4 - 0.5) * 0.16;
    posPresence[i3 + 2] = helixR * Math.sin(helixAngle);
  }

  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(posCloud, 3));
  particleGeo.setAttribute('aCohesive', new THREE.BufferAttribute(posCohesive, 3));
  particleGeo.setAttribute('aAcoustic', new THREE.BufferAttribute(posAcoustic, 3));
  particleGeo.setAttribute('aGraph', new THREE.BufferAttribute(posGraph, 3));
  particleGeo.setAttribute('aPresence', new THREE.BufferAttribute(posPresence, 3));
  particleGeo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
  particleGeo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));

  const particleMaterial = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uScrollMorph: { value: 0 },
      uWeightAcoustic: { value: 0 },
      uWeightGraph: { value: 0 },
      uWeightPresence: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uCursorPos: { value: new THREE.Vector3(0, 0, 0) },
      uCursorActive: { value: 0 },
      uReducedMotion: { value: prefersReducedMotion ? 1 : 0 },
    },
    vertexShader: PARTICLE_VERTEX_SHADER,
    fragmentShader: PARTICLE_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const particlePoints = new THREE.Points(particleGeo, particleMaterial);
  particlePoints.frustumCulled = false;
  coreGroup.add(particlePoints);

  // =========================================================================
  // 2. Delicate Synaptic Filaments (Curved Neural Arcs)
  // =========================================================================
  const FILAMENT_COUNT = 120;
  const SEGMENTS_PER_FILAMENT = 14;
  const TOTAL_LINE_VERTICES = FILAMENT_COUNT * SEGMENTS_PER_FILAMENT * 2;

  const linePositions = new Float32Array(TOTAL_LINE_VERTICES * 3);
  const lineProgress = new Float32Array(TOTAL_LINE_VERTICES);
  const lineSeeds = new Float32Array(TOTAL_LINE_VERTICES);

  let ptr = 0;
  const _pA = new THREE.Vector3();
  const _pB = new THREE.Vector3();
  const _pMid = new THREE.Vector3();
  const _curve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(),
    new THREE.Vector3(),
    new THREE.Vector3()
  );

  for (let f = 0; f < FILAMENT_COUNT; f++) {
    const fSeed = seededRandom(f * 7.13 + 9);
    const idxA = Math.floor(seededRandom(f * 3.1 + 11) * PARTICLE_COUNT);
    const idxB = Math.floor(seededRandom(f * 5.7 + 17) * PARTICLE_COUNT);

    _pA.set(posCohesive[idxA * 3], posCohesive[idxA * 3 + 1], posCohesive[idxA * 3 + 2]);
    _pB.set(posCohesive[idxB * 3], posCohesive[idxB * 3 + 1], posCohesive[idxB * 3 + 2]);
    _pMid.addVectors(_pA, _pB).multiplyScalar(0.5);
    _pMid.normalize().multiplyScalar(_pMid.length() + 0.55 + fSeed * 0.45);

    _curve.v0.copy(_pA);
    _curve.v1.copy(_pMid);
    _curve.v2.copy(_pB);

    const pts = _curve.getPoints(SEGMENTS_PER_FILAMENT);
    for (let s = 0; s < SEGMENTS_PER_FILAMENT; s++) {
      const a = pts[s];
      const b = pts[s + 1];

      linePositions[ptr * 3] = a.x;
      linePositions[ptr * 3 + 1] = a.y;
      linePositions[ptr * 3 + 2] = a.z;
      lineProgress[ptr] = s / SEGMENTS_PER_FILAMENT;
      lineSeeds[ptr] = fSeed;
      ptr++;

      linePositions[ptr * 3] = b.x;
      linePositions[ptr * 3 + 1] = b.y;
      linePositions[ptr * 3 + 2] = b.z;
      lineProgress[ptr] = (s + 1) / SEGMENTS_PER_FILAMENT;
      lineSeeds[ptr] = fSeed;
      ptr++;
    }
  }

  const filamentGeo = new THREE.BufferGeometry();
  filamentGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
  filamentGeo.setAttribute('aProgress', new THREE.BufferAttribute(lineProgress, 1));
  filamentGeo.setAttribute('aLineSeed', new THREE.BufferAttribute(lineSeeds, 1));

  const filamentMaterial = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 0.72 },
      uReducedMotion: { value: prefersReducedMotion ? 1 : 0 },
    },
    vertexShader: FILAMENT_VERTEX_SHADER,
    fragmentShader: FILAMENT_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const synapticFilaments = new THREE.LineSegments(filamentGeo, filamentMaterial);
  coreGroup.add(synapticFilaments);

  // =========================================================================
  // 3. Volumetric Light Rings & Obsidian Metallic Gimbal (Composite Group)
  // =========================================================================
  const ringsGroup = new THREE.Group();
  coreGroup.add(ringsGroup);

  const volumetricRingMaterials: THREE.ShaderMaterial[] = [];
  const volumetricRingMeshes: THREE.Mesh[] = [];

  const ringConfigs = [
    { radius: 2.95, tube: 0.045, tiltX: 1.15, tiltY: 0.32, opacity: 0.42, phase: 0.0 },
    { radius: 3.55, tube: 0.032, tiltX: -0.78, tiltY: 0.65, opacity: 0.30, phase: 2.1 },
    { radius: 4.2, tube: 0.024, tiltX: 0.42, tiltY: -0.95, opacity: 0.22, phase: 4.2 },
  ];

  ringConfigs.forEach((cfg) => {
    const ringGeo = new THREE.TorusGeometry(cfg.radius, cfg.tube, 16, 128);
    const ringMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: cfg.opacity },
        uPhase: { value: cfg.phase },
      },
      vertexShader: RING_SHADER_VERTEX,
      fragmentShader: RING_SHADER_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.set(cfg.tiltX, cfg.tiltY, 0);
    ringsGroup.add(ringMesh);
    volumetricRingMaterials.push(ringMat);
    volumetricRingMeshes.push(ringMesh);
  });

  // Obsidian metallic precision gimbal rings (PBR with RoomEnvironment reflections)
  const obsidianMetalMat = new THREE.MeshPhysicalMaterial({
    color: 0x161210,
    metalness: 0.92,
    roughness: 0.22,
    clearcoat: 0.6,
    clearcoatRoughness: 0.25,
    emissive: new THREE.Color(0x331100),
    emissiveIntensity: 0.25,
  });

  const gimbalGeoA = new THREE.TorusGeometry(3.25, 0.014, 16, 120);
  const gimbalA = new THREE.Mesh(gimbalGeoA, obsidianMetalMat);
  gimbalA.rotation.set(0.65, 0.45, 0);
  ringsGroup.add(gimbalA);

  const gimbalGeoB = new THREE.TorusGeometry(2.55, 0.011, 16, 100);
  const gimbalB = new THREE.Mesh(gimbalGeoB, obsidianMetalMat);
  gimbalB.rotation.set(-0.92, 0.28, 0.4);
  ringsGroup.add(gimbalB);

  // Subtle central bioluminescent hearth glow (soft radial billboard plane)
  const coreGlowGeo = new THREE.PlaneGeometry(5.6, 5.6);
  const coreGlowMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
    },
    vertexShader: RING_SHADER_VERTEX,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        float d = length(vUv - vec2(0.5)) * 2.0;
        float glow = exp(-d * d * 4.5) * (0.28 + 0.04 * sin(uTime * 0.9));
        vec3 col = mix(vec3(1.0, 0.333, 0.0), vec3(1.0, 0.65, 0.3), exp(-d * 3.0));
        gl_FragColor = vec4(col, glow);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const coreGlowMesh = new THREE.Mesh(coreGlowGeo, coreGlowMat);
  scene.add(coreGlowMesh);

  // =========================================================================
  // 3b. Central 3D Holographic Brain Circuit inside the Atom Rings
  // =========================================================================
  const brainCircuit = createBrainCircuitCore(
    renderer.capabilities.getMaxAnisotropy(),
    prefersReducedMotion
  );
  coreGroup.add(brainCircuit.group);
  scene.add(brainCircuit.holoMesh);

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  // =========================================================================
  // 4. Animation State & Render Loop
  // =========================================================================
  let scrollProgress = 0;
  let dampedScroll = 0;
  let pointerX = 0;
  let pointerY = 0;
  let dampedPointerX = 0;
  let dampedPointerY = 0;
  let cursorActive = 0;
  let activePillar = 0;

  let wAcoustic = 0;
  let wGraph = 0;
  let wPresence = 0;

  let disposed = false;
  let frameId = 0;
  const clock = new THREE.Clock();

  const onContextLost = (e: Event) => {
    e.preventDefault();
    cancelAnimationFrame(frameId);
    clearTimeout(frameId);
    callbacks.onContextLost?.();
  };

  const onContextRestored = () => {
    callbacks.onContextRestored?.();
  };

  renderer.domElement.addEventListener('webglcontextlost', onContextLost, false);
  renderer.domElement.addEventListener('webglcontextrestored', onContextRestored, false);

  const onResize = () => {
    if (disposed) return;
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    const pr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(pr);
    particleMaterial.uniforms.uPixelRatio.value = pr;
  };
  window.addEventListener('resize', onResize);

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync !== 'function') {
      frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function tick() {
    if (disposed) return;
    const delta = Math.min(clock.getDelta(), 0.1);
    const elapsed = clock.getElapsedTime();

    // Exponentially damp scroll, pointer, and pillar morph weights
    dampedScroll = THREE.MathUtils.damp(dampedScroll, scrollProgress, 4.2, delta);
    dampedPointerX = THREE.MathUtils.damp(dampedPointerX, pointerX, 5.5, delta);
    dampedPointerY = THREE.MathUtils.damp(dampedPointerY, pointerY, 5.5, delta);
    cursorActive = THREE.MathUtils.damp(
      cursorActive,
      Math.abs(pointerX) + Math.abs(pointerY) > 0.001 ? 1 : 0,
      3.5,
      delta
    );

    wAcoustic = THREE.MathUtils.damp(wAcoustic, activePillar === 1 ? 1 : 0, 4.8, delta);
    wGraph = THREE.MathUtils.damp(wGraph, activePillar === 2 ? 1 : 0, 4.8, delta);
    wPresence = THREE.MathUtils.damp(wPresence, activePillar === 3 ? 1 : 0, 4.8, delta);

    // Camera scroll dolly + asymmetric framing choreography
    // 0.0 (Hero): centered at z = 11.2
    // 0.33 (Chapter I): offset left so right-hand Memory Fragment breathes cleanly
    // 0.66 (Chapter II): offset right so left-hand Pillars frame the morphing core
    // 1.0 (Chapter III): deep intimate dolly inside the warm amber core
    const camZ =
      11.2 -
      dampedScroll * 6.9;
    const waveX =
      Math.sin(dampedScroll * Math.PI * 1.85) * -1.35 * (1 - Math.pow(dampedScroll, 2.2));
    const camX = waveX + dampedPointerX * 0.72;
    const camY = 0.15 - dampedScroll * 0.22 + dampedPointerY * 0.48;

    _targetCamPos.set(camX, camY, camZ);
    camera.position.lerp(_targetCamPos, 1 - Math.exp(-5.0 * delta));

    _targetLookAt.set(dampedPointerX * 0.25, dampedPointerY * 0.18, 0);
    _currentLookAt.lerp(_targetLookAt, 1 - Math.exp(-5.0 * delta));
    camera.lookAt(_currentLookAt);

    // Project normalized pointer into core space for particle gravity ripple
    _rayDir.set(dampedPointerX * 3.8, dampedPointerY * 2.6, 0.8);
    _cursorWorld.copy(_rayDir);

    // Update shader uniforms
    const motionFactor = prefersReducedMotion ? 0 : 1;
    particleMaterial.uniforms.uTime.value = elapsed;
    particleMaterial.uniforms.uScrollMorph.value = THREE.MathUtils.smoothstep(
      dampedScroll,
      0.04,
      0.58
    );
    particleMaterial.uniforms.uWeightAcoustic.value = wAcoustic;
    particleMaterial.uniforms.uWeightGraph.value = wGraph;
    particleMaterial.uniforms.uWeightPresence.value = wPresence;
    particleMaterial.uniforms.uCursorPos.value.copy(_cursorWorld);
    particleMaterial.uniforms.uCursorActive.value = cursorActive;

    filamentMaterial.uniforms.uTime.value = elapsed;
    filamentMaterial.uniforms.uIntensity.value =
      0.52 + 0.38 * THREE.MathUtils.smoothstep(dampedScroll, 0.1, 0.8);

    coreGlowMat.uniforms.uTime.value = elapsed;
    coreGlowMesh.quaternion.copy(camera.quaternion);

    const activePillarWeight = Math.max(wAcoustic, wGraph, wPresence);
    brainCircuit.update(elapsed, camera.quaternion, activePillarWeight);

    // Subtle rotation of core and orbital rings
    coreGroup.rotation.y = elapsed * 0.065 * motionFactor + dampedPointerX * 0.22;
    coreGroup.rotation.x = Math.sin(elapsed * 0.045) * 0.08 * motionFactor - dampedPointerY * 0.16;

    volumetricRingMeshes.forEach((mesh, idx) => {
      mesh.rotation.z += delta * (0.04 + idx * 0.018) * motionFactor;
      volumetricRingMaterials[idx].uniforms.uTime.value = elapsed;
    });
    gimbalA.rotation.z -= delta * 0.055 * motionFactor;
    gimbalB.rotation.x += delta * 0.042 * motionFactor;

    renderer.render(scene, camera);

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  }

  tick();

  return {
    setScrollProgress(progress: number) {
      scrollProgress = THREE.MathUtils.clamp(progress, 0, 1);
    },
    setPointerNormalized(nx: number, ny: number) {
      pointerX = THREE.MathUtils.clamp(nx, -1, 1);
      pointerY = THREE.MathUtils.clamp(ny, -1, 1);
    },
    setActivePillar(pillar: number) {
      activePillar = pillar;
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      particleGeo.dispose();
      particleMaterial.dispose();
      filamentGeo.dispose();
      filamentMaterial.dispose();
      coreGlowGeo.dispose();
      coreGlowMat.dispose();
      obsidianMetalMat.dispose();
      gimbalGeoA.dispose();
      gimbalGeoB.dispose();
      volumetricRingMeshes.forEach((m) => m.geometry.dispose());
      volumetricRingMaterials.forEach((m) => m.dispose());
      brainCircuit.dispose();
      envRenderTarget.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
