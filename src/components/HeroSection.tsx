import { motion, useReducedMotion } from 'motion/react';

export function HeroSection() {
  const prefersReduced = useReducedMotion();

  const scrollToArchive = () => {
    const target = document.getElementById('chapter-philosophy');
    if (target) {
      target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
    }
  };

  return (
    <section
      aria-label="Introduction"
      className="relative min-h-screen flex flex-col items-center justify-center px-6 md:px-12 pt-24 pb-16 text-center"
    >
      {/* Subtle dark radial readability scrim so bright 3D particles never wash out typography without obscuring the central brain circuit */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 52% at 50% 48%, rgba(5, 5, 5, 0.42) 0%, rgba(5, 5, 5, 0.2) 65%, transparent 100%)',
        }}
      />

      <div className="relative z-10 max-w-4xl mx-auto">
        <motion.p
          initial={prefersReduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
          className="font-mono text-[11px] tracking-[0.26em] text-[#FFC68A] mb-6 uppercase"
        >
          Living AI Personas · Coming Soon
        </motion.p>

        <motion.h1
          initial={prefersReduced ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1], delay: 0.25 }}
          className="font-serif font-normal text-[#F7F4EF] leading-[1.04] tracking-[-0.015em] [text-wrap:balance] drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)]"
          style={{ fontSize: 'clamp(2.75rem, 6vw, 5.5rem)' }}
        >
          Craft Living Personas.{' '}
          <span className="italic text-[#FFC68A]">Step Inside Their World.</span>
        </motion.h1>

        <motion.p
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1], delay: 0.45 }}
          className="mt-8 max-w-xl mx-auto font-sans text-base md:text-lg text-[#E6E0D8] leading-[1.7] tracking-[0.01em] drop-shadow-[0_2px_14px_rgba(0,0,0,0.9)]"
        >
          Create original AI personas—complete with their own personality, texting style, and
          evolving memory—and chat with them like someone who truly knows you.
        </motion.p>
      </div>

      {/* Minimal Vertical Scroll Cue */}
      <motion.button
        type="button"
        onClick={scrollToArchive}
        initial={prefersReduced ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.0, delay: 0.85 }}
        className="group relative z-10 mt-14 md:mt-0 md:absolute md:bottom-9 md:left-1/2 md:-translate-x-1/2 flex flex-col items-center gap-3 cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF9E44] px-4 py-2"
      >
        <span className="font-mono text-[10px] tracking-[0.26em] text-[#D1C9BF] group-hover:text-[#FFC68A] transition-colors whitespace-nowrap">
          SCROLL TO ENTER WONDERLAND
        </span>
        <span className="relative w-px h-10 bg-[#FF7B00]/35 overflow-hidden">
          {!prefersReduced && (
            <motion.span
              className="absolute top-0 left-0 w-full h-4 bg-gradient-to-b from-transparent via-[#FF9E44] to-[#FFC68A]"
              animate={{ y: [-16, 40] }}
              transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
            />
          )}
        </span>
      </motion.button>
    </section>
  );
}
