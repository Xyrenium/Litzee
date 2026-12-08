import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';

interface CircuitPath {
  points: Array<[number, number]>;
  speed: number;
  offset: number;
  highlight?: boolean;
}

// Normalized coordinates (0..1) forming a crisp anatomical lateral circuited brain
const BRAIN_OUTLINE: Array<[number, number]> = [
  [0.44, 0.72],
  [0.33, 0.71],
  [0.22, 0.64],
  [0.16, 0.52],
  [0.17, 0.37],
  [0.24, 0.24],
  [0.37, 0.16],
  [0.53, 0.15],
  [0.68, 0.19],
  [0.80, 0.30],
  [0.85, 0.44],
  [0.82, 0.58],
  [0.73, 0.68],
  [0.62, 0.73],
  [0.56, 0.80],
  [0.54, 0.88],
  [0.46, 0.88],
  [0.45, 0.78],
];

const CIRCUIT_PATHS: CircuitPath[] = [
  // Frontal cortex bus
  {
    points: [
      [0.23, 0.48],
      [0.31, 0.48],
      [0.38, 0.41],
      [0.48, 0.41],
    ],
    speed: 0.32,
    offset: 0.1,
    highlight: true,
  },
  {
    points: [
      [0.25, 0.34],
      [0.34, 0.34],
      [0.41, 0.27],
      [0.52, 0.27],
    ],
    speed: 0.26,
    offset: 0.45,
  },
  {
    points: [
      [0.28, 0.60],
      [0.37, 0.60],
      [0.44, 0.53],
      [0.54, 0.53],
    ],
    speed: 0.29,
    offset: 0.72,
  },
  // Central cognitive core & parietal bus
  {
    points: [
      [0.48, 0.21],
      [0.48, 0.33],
      [0.54, 0.39],
      [0.66, 0.39],
    ],
    speed: 0.35,
    offset: 0.25,
    highlight: true,
  },
  {
    points: [
      [0.59, 0.22],
      [0.59, 0.31],
      [0.66, 0.38],
      [0.76, 0.38],
    ],
    speed: 0.24,
    offset: 0.6,
  },
  // Occipital & temporal memory loops
  {
    points: [
      [0.54, 0.53],
      [0.64, 0.53],
      [0.71, 0.46],
      [0.79, 0.46],
    ],
    speed: 0.31,
    offset: 0.85,
    highlight: true,
  },
  {
    points: [
      [0.56, 0.62],
      [0.66, 0.62],
      [0.73, 0.55],
      [0.78, 0.55],
    ],
    speed: 0.27,
    offset: 0.35,
  },
  // Brainstem ascending bus
  {
    points: [
      [0.50, 0.86],
      [0.50, 0.69],
      [0.48, 0.61],
      [0.48, 0.41],
    ],
    speed: 0.38,
    offset: 0.05,
    highlight: true,
  },
  {
    points: [
      [0.53, 0.85],
      [0.53, 0.71],
      [0.58, 0.66],
      [0.65, 0.66],
    ],
    speed: 0.25,
    offset: 0.52,
  },
];

function CircuitedBrainVisual() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let time = 0;

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const scale = Math.min(width, height);
      const offsetX = (width - scale) * 0.5;
      const offsetY = (height - scale) * 0.5;
      const px = (nx: number) => offsetX + nx * scale;
      const py = (ny: number) => offsetY + ny * scale;

      // Subtle architectural grid lines behind brain
      ctx.strokeStyle = 'rgba(255, 123, 0, 0.08)';
      ctx.lineWidth = 1;
      const gridStep = scale * 0.125;
      for (let gx = offsetX; gx <= offsetX + scale; gx += gridStep) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }
      for (let gy = offsetY; gy <= offsetY + scale; gy += gridStep) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(width, gy);
        ctx.stroke();
      }

      // Soft warm neural core glow
      const glow = ctx.createRadialGradient(
        px(0.5),
        py(0.45),
        scale * 0.04,
        px(0.5),
        py(0.45),
        scale * 0.42
      );
      glow.addColorStop(0, 'rgba(255, 123, 0, 0.22)');
      glow.addColorStop(0.55, 'rgba(255, 85, 0, 0.07)');
      glow.addColorStop(1, 'rgba(255, 85, 0, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // Smooth outer anatomical brain silhouette
      ctx.save();
      ctx.shadowColor = 'rgba(255, 123, 0, 0.55)';
      ctx.shadowBlur = 14;
      ctx.strokeStyle = 'rgba(255, 198, 138, 0.65)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      const len = BRAIN_OUTLINE.length;
      for (let i = 0; i < len; i++) {
        const curr = BRAIN_OUTLINE[i];
        const next = BRAIN_OUTLINE[(i + 1) % len];
        const midX = (px(curr[0]) + px(next[0])) * 0.5;
        const midY = (py(curr[1]) + py(next[1])) * 0.5;
        if (i === 0) {
          const prev = BRAIN_OUTLINE[len - 1];
          ctx.moveTo((px(prev[0]) + px(curr[0])) * 0.5, (py(prev[1]) + py(curr[1])) * 0.5);
        }
        ctx.quadraticCurveTo(px(curr[0]), py(curr[1]), midX, midY);
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(255, 85, 0, 0.045)';
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // PCB Circuit traces & travelling synaptic impulses
      CIRCUIT_PATHS.forEach((trace) => {
        ctx.save();
        ctx.strokeStyle = trace.highlight
          ? 'rgba(255, 158, 68, 0.82)'
          : 'rgba(255, 123, 0, 0.48)';
        ctx.lineWidth = trace.highlight ? 1.7 : 1.25;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        ctx.beginPath();
        trace.points.forEach(([nx, ny], idx) => {
          if (idx === 0) ctx.moveTo(px(nx), py(ny));
          else ctx.lineTo(px(nx), py(ny));
        });
        ctx.stroke();

        // Solder pad terminals at start and end
        const first = trace.points[0];
        const last = trace.points[trace.points.length - 1];
        [first, last].forEach(([nx, ny]) => {
          ctx.beginPath();
          ctx.arc(px(nx), py(ny), 2.8, 0, Math.PI * 2);
          ctx.fillStyle = '#09090B';
          ctx.fill();
          ctx.strokeStyle = '#FFC68A';
          ctx.lineWidth = 1.3;
          ctx.stroke();
        });

        // Animated glowing impulse travelling along the circuit segments
        if (!prefersReduced) {
          let totalLen = 0;
          const segLens: number[] = [];
          for (let i = 0; i < trace.points.length - 1; i++) {
            const dx = px(trace.points[i + 1][0]) - px(trace.points[i][0]);
            const dy = py(trace.points[i + 1][1]) - py(trace.points[i][1]);
            const d = Math.hypot(dx, dy);
            segLens.push(d);
            totalLen += d;
          }

          const progress = (time * trace.speed + trace.offset) % 1;
          let targetDist = progress * totalLen;
          let ix = px(first[0]);
          let iy = py(first[1]);

          for (let i = 0; i < segLens.length; i++) {
            if (targetDist <= segLens[i]) {
              const t = segLens[i] > 0 ? targetDist / segLens[i] : 0;
              ix = px(trace.points[i][0]) + (px(trace.points[i + 1][0]) - px(trace.points[i][0])) * t;
              iy = py(trace.points[i][1]) + (py(trace.points[i + 1][1]) - py(trace.points[i][1])) * t;
              break;
            }
            targetDist -= segLens[i];
          }

          ctx.shadowColor = '#FFC68A';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(ix, iy, 2.7, 0, Math.PI * 2);
          ctx.fillStyle = '#FFF5E6';
          ctx.fill();
        }
        ctx.restore();
      });

      // Central processor node inside the cortex
      ctx.save();
      ctx.shadowColor = 'rgba(255, 158, 68, 0.9)';
      ctx.shadowBlur = 14;
      ctx.translate(px(0.51), py(0.41));
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = 'rgba(255, 123, 0, 0.3)';
      ctx.strokeStyle = '#FFC68A';
      ctx.lineWidth = 1.6;
      ctx.fillRect(-7, -7, 14, 14);
      ctx.strokeRect(-7, -7, 14, 14);
      ctx.restore();

      ctx.restore();

      if (!prefersReduced) {
        time += 0.016;
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => cancelAnimationFrame(rafId);
  }, [prefersReduced]);

  return (
    <div className="relative w-full h-64 sm:h-72">
      <canvas
        ref={canvasRef}
        aria-label="Circuited AI brain architecture diagram"
        className="w-full h-full block"
      />

      {/* Subtle architectural callout labels around the circuited brain */}
      <div className="pointer-events-none absolute top-3 left-1 font-mono text-[9px] tracking-[0.16em] text-[#FFC68A]">
        01 · TEMPERAMENT
      </div>
      <div className="pointer-events-none absolute top-4 right-1 font-mono text-[9px] tracking-[0.16em] text-[#D1C9BF] text-right">
        02 · MEMORY GRAPH
      </div>
      <div className="pointer-events-none absolute bottom-3 left-1 font-mono text-[9px] tracking-[0.16em] text-[#FF9E44]">
        03 · CONTEXT CORE
      </div>
    </div>
  );
}

export function PhilosophyChapter() {
  const prefersReduced = useReducedMotion();

  return (
    <section
      id="chapter-philosophy"
      className="relative py-28 md:py-44 px-6 md:px-12 max-w-7xl mx-auto"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-16 items-center">
        {/* Left: Editorial Narrative */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-7 lg:pr-8 bg-[#050505]/55 p-2 sm:p-4 rounded-sm"
        >
          <p className="font-mono text-[11px] tracking-[0.22em] text-[#FF9E44] mb-5 uppercase">
            Chapter I · Architecting an AI Mind
          </p>

          <h2
            className="font-serif font-normal text-[#F7F4EF] leading-[1.08] tracking-[-0.01em] [text-wrap:balance]"
            style={{ fontSize: 'clamp(2.15rem, 4.2vw, 3.65rem)' }}
          >
            Not a prompt wrapper—a{' '}
            <span className="italic text-[#FFC68A]">living neural mind.</span>
          </h2>

          <div className="mt-8 space-y-6 font-sans text-base md:text-[17px] text-[#E6E0D8] leading-[1.75] max-w-2xl">
            <p>
              Most AI chats feel shallow because they rely on fragile one-line prompts that break
              character within minutes. Litzee AI lets you architect a real synthetic mind—wiring
              personality traits, emotional instincts, quirks, and personal lore directly into your
              character’s core.
            </p>
            <p className="text-[#CBC3B9]">
              Every persona you build carries its own persistent memory graph and natural texting
              cadence, so every conversation feels less like querying a machine—and more like
              talking to someone who genuinely knows you.
            </p>
          </div>
        </motion.div>

        {/* Right: Circuited AI Brain Architecture Blueprint */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1], delay: 0.12 }}
          className="lg:col-span-5"
        >
          <aside
            aria-label="Circuited AI Brain Blueprint"
            className="relative bg-[#09090B]/95 border border-[#FF7B00]/30 p-7 md:p-8 shadow-[0_24px_80px_rgba(0,0,0,0.8)]"
            style={{
              backgroundImage:
                'radial-gradient(circle at 50% 45%, rgba(255, 110, 20, 0.12), transparent 65%)',
            }}
          >
            {/* Header Telemetry */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-5 border-b border-[#FF7B00]/25">
              <span className="font-mono text-[11px] tracking-[0.16em] text-[#FFC68A] tabular-nums">
                AI BRAIN BLUEPRINT
              </span>
              <span className="font-mono text-[11px] tracking-[0.12em] text-[#D1C9BF] tabular-nums">
                PERSONA CORE · REV 04
              </span>
            </div>

            {/* Circuited Brain Visualization */}
            <div className="py-5 border-b border-[#FF7B00]/20">
              <CircuitedBrainVisual />
            </div>

            {/* Cognitive Architecture Metrics */}
            <div className="grid grid-cols-3 gap-4 py-5 border-b border-[#FF7B00]/20">
              <div>
                <div className="font-mono text-[10px] tracking-[0.14em] text-[#C4BCB2] mb-1">
                  SYNAPSES
                </div>
                <div className="font-mono text-xs md:text-sm text-[#F7F4EF] tabular-nums">
                  MULTI-LAYER
                </div>
              </div>
              <div>
                <div className="font-mono text-[10px] tracking-[0.14em] text-[#C4BCB2] mb-1">
                  MEMORY
                </div>
                <div className="font-mono text-xs md:text-sm text-[#FFC68A]">
                  PERSISTENT
                </div>
              </div>
              <div>
                <div className="font-mono text-[10px] tracking-[0.14em] text-[#C4BCB2] mb-1">
                  IDENTITY
                </div>
                <div className="font-mono text-xs md:text-sm text-[#F7F4EF]">
                  SELF-COHERENT
                </div>
              </div>
            </div>

            {/* Footer Tag */}
            <div className="pt-4 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.14em] text-[#C4BCB2]">
              <span>CUSTOM PERSONA ARCHITECTURE</span>
              <span className="text-[#FF9E44]">BUILT FOR HUMAN CONNECTION</span>
            </div>
          </aside>
        </motion.div>
      </div>
    </section>
  );
}
