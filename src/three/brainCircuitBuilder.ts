import * as THREE from 'three';

export interface BrainCircuitHandle {
  group: THREE.Group;
  holoMesh: THREE.Mesh;
  update: (elapsed: number, cameraQuat: THREE.Quaternion, pillarWeight: number) => void;
  dispose: () => void;
}

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Generates a high-resolution procedural CanvasTexture depicting an iconic
 * symmetrical dual-hemisphere brain rendered from precision PCB circuit traces
 * and luminous neural nodes.
 */
function createBrainCircuitTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    const fallback = new THREE.CanvasTexture(canvas);
    fallback.colorSpace = THREE.SRGBColorSpace;
    return fallback;
  }

  ctx.clearRect(0, 0, size, size);
  const cx = size * 0.5;
  const cy = size * 0.48;
  const s = size * 0.34; // primary brain scale

  // Helper to draw a single hemisphere (dir = -1 left, +1 right)
  const drawHemisphere = (dir: -1 | 1) => {
    ctx.save();

    // 1. Subtle inner cortical ambient fill
    const lobeGrad = ctx.createRadialGradient(
      cx + dir * s * 0.32,
      cy,
      s * 0.06,
      cx + dir * s * 0.35,
      cy,
      s * 0.92
    );
    lobeGrad.addColorStop(0, 'rgba(255, 140, 36, 0.24)');
    lobeGrad.addColorStop(0.55, 'rgba(255, 85, 0, 0.11)');
    lobeGrad.addColorStop(1, 'rgba(255, 85, 0, 0)');
    ctx.fillStyle = lobeGrad;
    ctx.beginPath();
    ctx.ellipse(cx + dir * s * 0.36, cy, s * 0.48, s * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. Outer scalloped anatomical cortex perimeter
    ctx.shadowColor = 'rgba(255, 123, 0, 0.85)';
    ctx.shadowBlur = 16;
    ctx.strokeStyle = 'rgba(255, 198, 138, 0.92)';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    // Top longitudinal fissure start -> frontal -> parietal -> temporal -> occipital -> base
    ctx.moveTo(cx + dir * s * 0.055, cy - s * 0.74);
    ctx.bezierCurveTo(
      cx + dir * s * 0.28,
      cy - s * 0.84,
      cx + dir * s * 0.56,
      cy - s * 0.68,
      cx + dir * s * 0.63,
      cy - s * 0.46
    );
    ctx.bezierCurveTo(
      cx + dir * s * 0.76,
      cy - s * 0.34,
      cx + dir * s * 0.82,
      cy - s * 0.12,
      cx + dir * s * 0.78,
      cy + s * 0.05
    );
    ctx.bezierCurveTo(
      cx + dir * s * 0.86,
      cy + s * 0.22,
      cx + dir * s * 0.8,
      cy + s * 0.46,
      cx + dir * s * 0.64,
      cy + s * 0.56
    );
    ctx.bezierCurveTo(
      cx + dir * s * 0.58,
      cy + s * 0.75,
      cx + dir * s * 0.34,
      cy + s * 0.84,
      cx + dir * s * 0.14,
      cy + s * 0.75
    );
    ctx.bezierCurveTo(
      cx + dir * s * 0.07,
      cy + s * 0.71,
      cx + dir * s * 0.055,
      cy + s * 0.62,
      cx + dir * s * 0.055,
      cy + s * 0.52
    );
    ctx.stroke();

    // Inner longitudinal fissure wall
    ctx.beginPath();
    ctx.moveTo(cx + dir * s * 0.055, cy - s * 0.74);
    ctx.lineTo(cx + dir * s * 0.055, cy - s * 0.18);
    ctx.moveTo(cx + dir * s * 0.055, cy + s * 0.18);
    ctx.lineTo(cx + dir * s * 0.055, cy + s * 0.52);
    ctx.stroke();

    // 3. Precision PCB Circuit Traces inside the hemisphere (45-deg & orthogonal pathways)
    const traces: Array<Array<[number, number]>> = [
      // Frontal upper bus
      [
        [0.09, -0.56],
        [0.24, -0.56],
        [0.34, -0.66],
        [0.48, -0.66],
      ],
      [
        [0.09, -0.44],
        [0.2, -0.44],
        [0.32, -0.32],
        [0.52, -0.32],
        [0.62, -0.42],
      ],
      [
        [0.14, -0.3],
        [0.26, -0.18],
        [0.44, -0.18],
        [0.58, -0.04],
        [0.7, -0.04],
      ],
      // Parietal / Central neural hub
      [
        [0.12, -0.08],
        [0.34, -0.08],
        [0.44, 0.02],
        [0.66, 0.02],
      ],
      [
        [0.12, 0.08],
        [0.28, 0.08],
        [0.4, 0.2],
        [0.64, 0.2],
        [0.73, 0.29],
      ],
      // Temporal lower circuit bus
      [
        [0.1, 0.22],
        [0.22, 0.22],
        [0.32, 0.34],
        [0.52, 0.34],
        [0.62, 0.44],
      ],
      [
        [0.09, 0.36],
        [0.24, 0.36],
        [0.34, 0.48],
        [0.48, 0.48],
        [0.55, 0.55],
      ],
      [
        [0.14, 0.5],
        [0.26, 0.62],
        [0.4, 0.62],
        [0.46, 0.68],
      ],
      // Cross-gyri micro-traces
      [
        [0.34, -0.52],
        [0.44, -0.42],
        [0.44, -0.26],
      ],
      [
        [0.52, -0.22],
        [0.62, -0.22],
        [0.68, -0.15],
      ],
      [
        [0.34, 0.06],
        [0.34, 0.24],
        [0.44, 0.34],
      ],
      [
        [0.54, 0.2],
        [0.54, 0.06],
        [0.64, 0.14],
      ],
      [
        [0.22, 0.48],
        [0.22, 0.64],
        [0.3, 0.72],
      ],
    ];

    const nodes: Array<[number, number, number]> = [];

    ctx.shadowBlur = 10;
    traces.forEach((poly, idx) => {
      ctx.strokeStyle =
        idx % 2 === 0 ? 'rgba(255, 148, 54, 0.92)' : 'rgba(255, 198, 138, 0.78)';
      ctx.lineWidth = idx % 3 === 0 ? 2.6 : 1.9;
      ctx.beginPath();
      poly.forEach(([px, py], pIdx) => {
        const x = cx + dir * s * px;
        const y = cy + s * py;
        if (pIdx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      // Collect endpoint & key bend solder pads
      const first = poly[0];
      const last = poly[poly.length - 1];
      nodes.push([first[0], first[1], 4.2]);
      nodes.push([last[0], last[1], 5.2]);
      if (poly.length > 3) {
        const mid = poly[Math.floor(poly.length / 2)];
        nodes.push([mid[0], mid[1], 3.4]);
      }
    });

    // 4. Solder Via Pads & Luminous Terminal Nodes
    nodes.forEach(([nx, ny, r], nIdx) => {
      const x = cx + dir * s * nx;
      const y = cy + s * ny;

      ctx.shadowColor = 'rgba(255, 179, 102, 0.95)';
      ctx.shadowBlur = 12;

      // Outer ring pad
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = '#070504';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = nIdx % 2 === 0 ? '#FFC68A' : '#FF8C24';
      ctx.stroke();

      // Bright incandescent pin core
      ctx.beginPath();
      ctx.arc(x, y, r * 0.42, 0, Math.PI * 2);
      ctx.fillStyle = '#FFF3E0';
      ctx.fill();
    });

    ctx.restore();
  };

  drawHemisphere(-1);
  drawHemisphere(1);

  // 5. Corpus Callosum Synaptic Bridges & Central Core Chip
  ctx.save();
  ctx.shadowColor = 'rgba(255, 140, 36, 0.95)';
  ctx.shadowBlur = 14;
  ctx.strokeStyle = 'rgba(255, 208, 153, 0.9)';
  ctx.lineWidth = 2.2;

  const bridgeYs = [-0.14, -0.05, 0.04, 0.13];
  bridgeYs.forEach((by) => {
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.12, cy + s * by);
    ctx.lineTo(cx + s * 0.12, cy + s * by);
    ctx.stroke();
  });

  // Central neural processor diamond
  ctx.beginPath();
  ctx.moveTo(cx, cy - s * 0.11);
  ctx.lineTo(cx + s * 0.085, cy);
  ctx.lineTo(cx, cy + s * 0.11);
  ctx.lineTo(cx - s * 0.085, cy);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255, 110, 20, 0.35)';
  ctx.fill();
  ctx.strokeStyle = '#FFD9AD';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Brainstem descending data bus pins
  const stemXs = [-0.042, 0, 0.042];
  stemXs.forEach((sx, idx) => {
    const x = cx + s * sx;
    const yStart = cy + s * 0.56;
    const yEnd = cy + s * (idx === 1 ? 0.92 : 0.85);
    ctx.beginPath();
    ctx.moveTo(x, yStart);
    ctx.lineTo(x, yEnd);
    ctx.strokeStyle = 'rgba(255, 148, 54, 0.85)';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x, yEnd, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#FFD9AD';
    ctx.fill();
  });
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

const HOLO_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const HOLO_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uTime;
  uniform float uReducedMotion;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    vec4 tex = texture2D(uMap, vUv);
    if (tex.a < 0.01) discard;

    float motion = 1.0 - uReducedMotion;
    float dist = length(vUv - vec2(0.5)) * 2.0;

    // Outward radial neural pulse through the brain circuit traces
    float wave = sin(dist * 9.0 - uTime * 2.2 * motion) * 0.5 + 0.5;
    float pulseBoost = 0.82 + pow(wave, 3.0) * 0.42;

    // Subtle vertical scan shimmer
    float scan = 0.92 + 0.08 * sin(vUv.y * 120.0 + uTime * 3.0 * motion);

    vec3 col = tex.rgb * pulseBoost * scan;
    float alpha = tex.a * uOpacity;

    gl_FragColor = vec4(col, alpha);
  }
`;

const CIRCUIT_3D_VERTEX = /* glsl */ `
  attribute float aProgress;
  attribute float aSeed;
  uniform float uTime;
  uniform float uReducedMotion;
  varying float vProgress;
  varying float vPulse;

  void main() {
    float motion = 1.0 - uReducedMotion;
    vec3 pos = position;
    pos += normalize(pos + vec3(0.0001)) * sin(uTime * 0.9 + aSeed * 6.2831) * 0.025 * motion;

    vProgress = aProgress;
    vPulse = fract(uTime * (0.35 + aSeed * 0.25) + aSeed * 5.0);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const CIRCUIT_3D_FRAGMENT = /* glsl */ `
  uniform float uAlpha;
  varying float vProgress;
  varying float vPulse;

  void main() {
    float d = abs(vProgress - vPulse);
    float spark = exp(-d * 18.0);
    vec3 baseCol = vec3(1.0, 0.42, 0.04);
    vec3 sparkCol = vec3(1.0, 0.85, 0.62);
    vec3 col = mix(baseCol, sparkCol, spark);
    float alpha = (0.28 + spark * 0.72) * uAlpha;
    gl_FragColor = vec4(col, alpha);
  }
`;

/**
 * Builds the 3D Brain Circuit centerpiece suspended at the heart of the atom rings.
 */
export function createBrainCircuitCore(
  maxAnisotropy: number,
  prefersReducedMotion: boolean
): BrainCircuitHandle {
  const group = new THREE.Group();

  // 1. Central Holographic Brain Circuit Plane (world-space billboarded by scene)
  const brainTexture = createBrainCircuitTexture(maxAnisotropy);
  const holoGeo = new THREE.PlaneGeometry(3.35, 3.35);
  const holoMat = new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: brainTexture },
      uTime: { value: 0 },
      uReducedMotion: { value: prefersReducedMotion ? 1 : 0 },
      uOpacity: { value: 0.92 },
    },
    vertexShader: HOLO_VERTEX_SHADER,
    fragmentShader: HOLO_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const holoMesh = new THREE.Mesh(holoGeo, holoMat);
  holoMesh.renderOrder = 3;

  // 2. Volumetric 3D Dual-Hemisphere Brain Circuit Shell Traces (LineSegments)
  const TRACE_COUNT = 54;
  const SEGMENTS = 5;
  const VERTEX_COUNT = TRACE_COUNT * 2 * SEGMENTS * 2;
  const posArr = new Float32Array(VERTEX_COUNT * 3);
  const progArr = new Float32Array(VERTEX_COUNT);
  const seedArr = new Float32Array(VERTEX_COUNT);

  const nodePositions: THREE.Vector3[] = [];
  let vPtr = 0;

  for (let i = 0; i < TRACE_COUNT; i++) {
    const s1 = seededRandom(i * 2.13 + 3);
    const s2 = seededRandom(i * 4.71 + 7);
    const s3 = seededRandom(i * 6.37 + 11);

    // Parametric brain hemisphere point
    const phi = 0.25 + s1 * (Math.PI - 0.5);
    const theta = (s2 - 0.5) * Math.PI * 0.92;
    const r = 1.05 + (s3 - 0.5) * 0.28;

    const bx = 0.14 + Math.abs(Math.sin(phi) * Math.cos(theta)) * r * 0.85;
    const by = Math.cos(phi) * r * 1.05;
    const bz = Math.sin(phi) * Math.sin(theta) * r * 0.92;

    // Build stepped 45-degree 3D PCB circuit polyline for both hemispheres (-1 and +1)
    for (const side of [-1, 1] as const) {
      const pts: THREE.Vector3[] = [];
      let cx = bx * side;
      let cy = by;
      let cz = bz;
      pts.push(new THREE.Vector3(cx, cy, cz));

      for (let seg = 0; seg < SEGMENTS; seg++) {
        const dirStep = seededRandom(i * 13 + seg * 5 + 1);
        const stepLen = 0.16 + seededRandom(i * 7 + seg * 3) * 0.18;
        if (dirStep < 0.35) {
          cy += (cy > 0 ? -1 : 1) * stepLen;
        } else if (dirStep < 0.7) {
          cx += (Math.abs(cx) > 0.6 ? -side : side) * stepLen * 0.75;
          cy += (s1 - 0.5) * stepLen * 0.75;
        } else {
          cz += (cz > 0 ? -1 : 1) * stepLen * 0.8;
          cx += -side * stepLen * 0.4;
        }
        pts.push(new THREE.Vector3(cx, cy, cz));
      }

      nodePositions.push(pts[0], pts[pts.length - 1]);

      for (let seg = 0; seg < SEGMENTS; seg++) {
        const a = pts[seg];
        const b = pts[seg + 1];
        posArr[vPtr * 3] = a.x;
        posArr[vPtr * 3 + 1] = a.y;
        posArr[vPtr * 3 + 2] = a.z;
        progArr[vPtr] = seg / SEGMENTS;
        seedArr[vPtr] = s1;
        vPtr++;

        posArr[vPtr * 3] = b.x;
        posArr[vPtr * 3 + 1] = b.y;
        posArr[vPtr * 3 + 2] = b.z;
        progArr[vPtr] = (seg + 1) / SEGMENTS;
        seedArr[vPtr] = s1;
        vPtr++;
      }
    }
  }

  const circuit3DGeo = new THREE.BufferGeometry();
  circuit3DGeo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
  circuit3DGeo.setAttribute('aProgress', new THREE.BufferAttribute(progArr, 1));
  circuit3DGeo.setAttribute('aSeed', new THREE.BufferAttribute(seedArr, 1));

  const circuit3DMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uReducedMotion: { value: prefersReducedMotion ? 1 : 0 },
      uAlpha: { value: 0.78 },
    },
    vertexShader: CIRCUIT_3D_VERTEX,
    fragmentShader: CIRCUIT_3D_FRAGMENT,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const circuit3DLines = new THREE.LineSegments(circuit3DGeo, circuit3DMat);
  group.add(circuit3DLines);

  // 3. Instanced Circuit Terminal Via Nodes in 3D
  const nodeGeo = new THREE.OctahedronGeometry(0.026, 0);
  const nodeMat = new THREE.MeshBasicMaterial({
    color: 0xffc68a,
    transparent: true,
    opacity: 0.88,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const nodeMesh = new THREE.InstancedMesh(nodeGeo, nodeMat, nodePositions.length);
  const dummy = new THREE.Object3D();
  nodePositions.forEach((p, idx) => {
    dummy.position.copy(p);
    dummy.scale.setScalar(idx % 2 === 0 ? 1.15 : 0.8);
    dummy.updateMatrix();
    nodeMesh.setMatrixAt(idx, dummy.matrix);
  });
  nodeMesh.instanceMatrix.needsUpdate = true;
  nodeMesh.computeBoundingSphere();
  nodeMesh.frustumCulled = false;
  group.add(nodeMesh);

  return {
    group,
    holoMesh,
    update(elapsed: number, cameraQuat: THREE.Quaternion, pillarWeight: number) {
      holoMat.uniforms.uTime.value = elapsed;
      circuit3DMat.uniforms.uTime.value = elapsed;

      // Gently billboard the crisp holographic brain emblem toward the viewer
      // while allowing subtle floating tilt, and dim slightly when pillars morph
      holoMesh.quaternion.copy(cameraQuat);
      holoMat.uniforms.uOpacity.value = THREE.MathUtils.lerp(0.92, 0.55, pillarWeight);
      circuit3DMat.uniforms.uAlpha.value = THREE.MathUtils.lerp(0.8, 0.45, pillarWeight);
    },
    dispose() {
      brainTexture.dispose();
      holoGeo.dispose();
      holoMat.dispose();
      circuit3DGeo.dispose();
      circuit3DMat.dispose();
      nodeGeo.dispose();
      nodeMat.dispose();
    },
  };
}
