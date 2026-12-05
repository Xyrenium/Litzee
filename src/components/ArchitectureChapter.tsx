import { motion, useReducedMotion } from 'motion/react';

interface PillarItem {
  id: number;
  title: string;
  description: string;
  geometryLabel: string;
}

const PILLARS: PillarItem[] = [
  {
    id: 1,
    title: '01 / VOICE & PERSONALITY SCULPTING',
    description:
      'Define speech cadence, emotional nuance, flaws, humor, and vocal warmth so every line sounds unmistakably theirs.',
    geometryLabel: 'Harmonic Voice Shell',
  },
  {
    id: 2,
    title: '02 / LIVING LORE & MEMORY GRAPH',
    description:
      'Anchor backstories, world-building, and shared moments into an evolving memory web that deepens over time.',
    geometryLabel: 'Lore Constellation',
  },
  {
    id: 3,
    title: '03 / UNSCRIPTED ROLEPLAY PRESENCE',
    description:
      'Converse directly with a character who improvises, remembers promises, and reacts authentically to every moment.',
    geometryLabel: 'Living Continuum',
  },
];

interface ArchitectureChapterProps {
  activePillar: number;
  onPillarChange: (pillarId: number) => void;
}

export function ArchitectureChapter({ activePillar, onPillarChange }: ArchitectureChapterProps) {
  const prefersReduced = useReducedMotion();

  return (
    <section
      aria-label="Crafting Your Character"
      className="relative py-28 md:py-44 px-6 md:px-12 max-w-7xl mx-auto"
    >
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-2xl mb-16 md:mb-20"
      >
        <p className="font-mono text-[11px] tracking-[0.22em] text-[#FF9E44] mb-5 uppercase">
          Chapter II · Crafting Your Character
        </p>
        <h2
          className="font-serif font-normal text-[#F7F4EF] leading-[1.08] tracking-[-0.01em] [text-wrap:balance]"
          style={{ fontSize: 'clamp(2.15rem, 4.2vw, 3.65rem)' }}
        >
          Three dimensions that turn imagination into{' '}
          <span className="italic text-[#FFC68A]">living presence.</span>
        </h2>
      </motion.div>

      {/* Interactive Typographic Rows with 1px Orange Dividers */}
      <div
        className="border-t border-[#FF7B00]/25 bg-[#050505]/65"
        onMouseLeave={() => onPillarChange(0)}
      >
        {PILLARS.map((pillar) => {
          const isActive = activePillar === pillar.id;
          return (
            <div
              key={pillar.id}
              role="button"
              tabIndex={0}
              onMouseEnter={() => onPillarChange(pillar.id)}
              onFocus={() => onPillarChange(pillar.id)}
              onBlur={() => onPillarChange(0)}
              onClick={() => onPillarChange(isActive ? 0 : pillar.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onPillarChange(isActive ? 0 : pillar.id);
                }
              }}
              aria-pressed={isActive}
              className={`group relative border-b transition-colors duration-200 py-9 md:py-12 cursor-pointer focus:outline-none ${
                isActive
                  ? 'border-[#FF9E44]/85 bg-[#FF5500]/[0.07]'
                  : 'border-[#FF7B00]/25 hover:border-[#FF9E44]/65 hover:bg-[#0A0A0C]/65'
              }`}
            >
              {/* Luminous top hairline accent on active */}
              <div
                aria-hidden="true"
                className={`absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-[#FF7B00] via-[#FFC68A] to-transparent transition-opacity duration-300 ${
                  isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-70'
                }`}
              />

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-baseline px-2 md:px-4">
                <div className="lg:col-span-5">
                  <h3
                    className={`font-mono text-sm md:text-base tracking-[0.12em] transition-colors duration-200 ${
                      isActive
                        ? 'text-[#FFC68A]'
                        : 'text-[#F7F4EF] group-hover:text-[#FFC68A]'
                    }`}
                  >
                    {pillar.title}
                  </h3>
                </div>

                <div className="lg:col-span-5">
                  <p
                    className={`font-sans text-sm md:text-base leading-[1.65] transition-colors duration-200 ${
                      isActive
                        ? 'text-[#F7F4EF]'
                        : 'text-[#D6CFC7] group-hover:text-[#F7F4EF]'
                    }`}
                  >
                    {pillar.description}
                  </p>
                </div>

                <div className="lg:col-span-2 lg:text-right">
                  <span
                    className={`font-mono text-[10px] tracking-[0.16em] uppercase transition-colors duration-200 ${
                      isActive
                        ? 'text-[#FF9E44]'
                        : 'text-[#C4BCB2] group-hover:text-[#FFC68A]'
                    }`}
                  >
                    {pillar.geometryLabel}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
