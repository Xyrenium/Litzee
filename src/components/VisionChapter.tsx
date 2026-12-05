import { motion, useReducedMotion } from 'motion/react';

export function VisionChapter() {
  const prefersReduced = useReducedMotion();

  return (
    <section
      aria-label="The Wonderland Vision"
      className="relative min-h-[82vh] flex items-center justify-center px-6 md:px-12 py-32 overflow-hidden"
    >
      {/* Warm amber rim-lighting and full-bleed dark vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(255, 85, 0, 0.14) 0%, rgba(10, 10, 12, 0.65) 48%, rgba(5, 5, 5, 0.96) 100%)',
        }}
      />

      {/* Subtle warm rim hairline arc */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(78vw,680px)] h-[min(78vw,680px)] rounded-full border border-[#FF7B00]/20 shadow-[0_0_120px_rgba(255,85,0,0.09)]"
      />

      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 26 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 max-w-4xl mx-auto text-center"
      >
        <p className="font-mono text-[11px] tracking-[0.24em] text-[#FF9E44] mb-8 uppercase">
          Chapter III · The Wonderland Vision
        </p>

        <blockquote
          className="font-serif font-normal text-[#F7F4EF] leading-[1.16] tracking-[-0.01em] [text-wrap:balance] drop-shadow-[0_4px_24px_rgba(0,0,0,0.9)]"
          style={{ fontSize: 'clamp(1.9rem, 4.1vw, 3.55rem)' }}
        >
          “The worlds you imagine should never stay locked inside your head. When an AI character
          can listen, remember, and answer in their own{' '}
          <span className="italic text-[#FFC68A]">living voice</span>, a story stops being
          something you read—and becomes somewhere you belong.”
        </blockquote>

        <div className="mt-12 flex items-center justify-center gap-4 font-mono text-[11px] tracking-[0.22em] text-[#D1C9BF]">
          <span className="w-8 h-px bg-[#FF7B00]/50" aria-hidden="true" />
          <span>LITZEE.COM · LIVING AI PERSONAS · COMING SOON</span>
          <span className="w-8 h-px bg-[#FF7B00]/50" aria-hidden="true" />
        </div>
      </motion.div>
    </section>
  );
}
