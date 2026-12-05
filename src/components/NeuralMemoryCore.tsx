import { useEffect, useRef, useState } from 'react';
import { createNeuralCoreScene, type NeuralCoreController } from '../three/neuralCoreScene';

interface NeuralMemoryCoreProps {
  activePillar: number;
}

export function NeuralMemoryCore({ activePillar }: NeuralMemoryCoreProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<NeuralCoreController | null>(null);
  const [fallbackActive, setFallbackActive] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let controller: NeuralCoreController | null = null;
    try {
      controller = createNeuralCoreScene(container, {
        onContextLost: () => setFallbackActive(true),
        onContextRestored: () => setFallbackActive(false),
      });
      controllerRef.current = controller;
    } catch {
      setFallbackActive(true);
      return;
    }

    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -((e.clientY / window.innerHeight) * 2 - 1);
      controllerRef.current?.setPointerNormalized(nx, ny);
    };

    const handleScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = window.scrollY / maxScroll;
      controllerRef.current?.setScrollProgress(progress);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', handleScroll);
      controller?.dispose();
      controllerRef.current = null;
    };
  }, []);

  useEffect(() => {
    controllerRef.current?.setActivePillar(activePillar);
  }, [activePillar]);

  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden" aria-hidden="true">
      {/* Ambient obsidian vignette and fallback warm amber aura */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(255, 85, 0, 0.11) 0%, rgba(10, 10, 12, 0.45) 45%, rgba(5, 5, 5, 0.96) 100%)',
        }}
      />

      {!fallbackActive && <div ref={mountRef} className="absolute inset-0 w-full h-full" />}

      {fallbackActive && (
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(255, 123, 0, 0.22) 0%, rgba(255, 85, 0, 0.08) 32%, rgba(5, 5, 5, 1) 75%)',
          }}
        />
      )}

      {/* Subtle cinematic radial edge vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 42%, rgba(5, 5, 5, 0.72) 100%)',
        }}
      />
    </div>
  );
}
