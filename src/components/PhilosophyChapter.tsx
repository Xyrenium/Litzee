import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';

function AcousticWaveformVisual() {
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

      const midY = height / 2;

      ctx.strokeStyle = 'rgba(255, 123, 0, 0.28)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, midY);
      ctx.lineTo(width, midY);
      ctx.stroke();

      const barCount = 56;
      const gap = width / barCount;
      for (let i = 0; i < barCount; i++) {
        const norm = i / barCount;
        const envelope = Math.sin(norm * Math.PI);
        const harmonic =
          Math.abs(Math.sin(norm * 14 + time * 1.4)) * 0.55 +
          Math.abs(Math.cos(norm * 23 - time * 0.9)) * 0.45;
        const h = Math.max(3, envelope * harmonic * (height * 0.72));
        const x = i * gap + gap * 0.5;

        const grad = ctx.createLinearGradient(0, midY - h / 2, 0, midY + h / 2);
        grad.addColorStop(0, 'rgba(255, 198, 138, 0.2)');
        grad.addColorStop(0.5, 'rgba(255, 140, 36, 0.9)');
        grad.addColorStop(1, 'rgba(255, 85, 0, 0.2)');

        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x, midY - h / 2);
        ctx.lineTo(x, midY + h / 2);
        ctx.stroke();
      }

      ctx.strokeStyle = 'rgba(255, 208, 153, 0.85)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      for (let x = 0; x <= width; x += 3) {
        const norm = x / width;
        const env = Math.sin(norm * Math.PI);
        const y =
          midY +
          env *
            (Math.sin(norm * 12 + time * 1.6) * 14 +
              Math.cos(norm * 21 - time * 1.1) * 7);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.restore();

      if (!prefersReduced) {
        time += 0.018;
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => cancelAnimationFrame(rafId);
  }, [prefersReduced]);

  return (
    <canvas
      ref={canvasRef}
      aria-label="Simulated character voice synthesis waveform"
      className="w-full h-24 block"
    />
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
            Chapter I · The Persona Engine
          </p>

          <h2
            className="font-serif font-normal text-[#F7F4EF] leading-[1.08] tracking-[-0.01em] [text-wrap:balance]"
            style={{ fontSize: 'clamp(2.15rem, 4.2vw, 3.65rem)' }}
          >
            Beyond scripted bots—characters that{' '}
            <span className="italic text-[#FFC68A]">truly feel present.</span>
          </h2>

          <div className="mt-8 space-y-6 font-sans text-base md:text-[17px] text-[#E6E0D8] leading-[1.75] max-w-2xl">
            <p>
              Most roleplay platforms hand you hollow text boxes that forget who they are ten
              messages in. Litzee AI is built around a deeper craft: shaping an original
              character’s inner world—their cadence, humor, boundaries, secrets, and voice—until
              every exchange feels unmistakably alive.
            </p>
            <p className="text-[#CBC3B9]">
              Whether you are creating a sharp-witted confidant, a storied world-traveler, or a
              companion born purely from your imagination, you don’t just prompt them—you step
              across the threshold and meet them in real time.
            </p>
          </div>
        </motion.div>

        {/* Right: Non-interactive Persona Core Artifact */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1], delay: 0.12 }}
          className="lg:col-span-5"
        >
          <aside
            aria-label="Persona Core Preview"
            className="relative bg-[#09090B]/95 border border-[#FF7B00]/30 p-7 md:p-8 shadow-[0_24px_80px_rgba(0,0,0,0.8)]"
            style={{
              backgroundImage:
                'radial-gradient(circle at 85% 12%, rgba(255, 110, 20, 0.14), transparent 55%)',
            }}
          >
            {/* Header Telemetry */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-5 border-b border-[#FF7B00]/25">
              <span className="font-mono text-[11px] tracking-[0.16em] text-[#FFC68A] tabular-nums">
                PERSONA #0419
              </span>
              <span className="font-mono text-[11px] tracking-[0.12em] text-[#D1C9BF] tabular-nums">
                ORIGINAL CHARACTER · ACTIVE CORE
              </span>
            </div>

            {/* Acoustic Waveform Visualization */}
            <div className="py-6 border-b border-[#FF7B00]/20">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="font-mono text-[10px] tracking-[0.18em] text-[#D1C9BF]">
                  VOICE SIGNATURE
                </span>
                <span className="font-mono text-[10px] tracking-[0.14em] text-[#FF9E44] tabular-nums">
                  EXPRESSIVE · REAL-TIME
                </span>
              </div>
              <AcousticWaveformVisual />
            </div>

            {/* Persona Coherence Metrics */}
            <div className="grid grid-cols-3 gap-4 py-5 border-b border-[#FF7B00]/20">
              <div>
                <div className="font-mono text-[10px] tracking-[0.14em] text-[#C4BCB2] mb-1">
                  COHERENCE
                </div>
                <div className="font-mono text-sm md:text-base text-[#F7F4EF] tabular-nums">
                  99.4%
                </div>
              </div>
              <div>
                <div className="font-mono text-[10px] tracking-[0.14em] text-[#C4BCB2] mb-1">
                  TIMBRE
                </div>
                <div className="font-mono text-sm md:text-base text-[#FFC68A] tabular-nums">
                  418.6 Hz
                </div>
              </div>
              <div>
                <div className="font-mono text-[10px] tracking-[0.14em] text-[#C4BCB2] mb-1">
                  MEMORY
                </div>
                <div className="font-mono text-sm md:text-base text-[#F7F4EF] tabular-nums">
                  PERSISTENT
                </div>
              </div>
            </div>

            {/* Character Dialogue Snippet */}
            <div className="pt-5">
              <p className="font-serif italic text-lg text-[#F7F4EF] leading-[1.5]">
                “You always pause right before you change your mind. Tell me what you’re really
                thinking—we have all night.”
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.14em] text-[#C4BCB2]">
                <span>ARCHETYPE: MIDNIGHT CONFIDANT</span>
                <span className="text-[#FF9E44]">MODE: LIVE ROLEPLAY</span>
              </div>
            </div>
          </aside>
        </motion.div>
      </div>
    </section>
  );
}
