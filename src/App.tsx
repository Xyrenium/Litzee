/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, useScroll, useSpring } from 'motion/react';
import { useState } from 'react';
import { ArchitectureChapter } from './components/ArchitectureChapter';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { NeuralMemoryCore } from './components/NeuralMemoryCore';
import { PhilosophyChapter } from './components/PhilosophyChapter';
import { TopBar } from './components/TopBar';
import { VisionChapter } from './components/VisionChapter';

export default function App() {
  const [activePillar, setActivePillar] = useState<number>(0);
  const { scrollYProgress } = useScroll();
  const scaleY = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <div className="relative min-h-screen bg-[#050505] text-[#F3EFEA]">
      {/* Fixed 3D Neural Memory Core Background */}
      <NeuralMemoryCore activePillar={activePillar} />

      {/* Subtle Procedural Film Grain Overlay */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-20 pointer-events-none film-grain opacity-45"
      />

      {/* Minimalist Top Bar */}
      <TopBar />

      {/* Quiet Scroll Depth Hairline */}
      <div
        aria-hidden="true"
        className="hidden md:block fixed right-6 top-1/2 -translate-y-1/2 z-20 w-px h-28 bg-[#FF5500]/15 pointer-events-none"
      >
        <motion.div
          className="w-full h-full bg-gradient-to-b from-[#FF5500] to-[#FFB366] origin-top"
          style={{ scaleY }}
        />
      </div>

      {/* Main Editorial Scrollytelling Canvas */}
      <main className="relative z-10">
        <HeroSection />
        <PhilosophyChapter />
        <ArchitectureChapter
          activePillar={activePillar}
          onPillarChange={setActivePillar}
        />
        <VisionChapter />
      </main>

      <Footer />
    </div>
  );
}
