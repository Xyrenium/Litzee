export function Footer() {
  return (
    <footer className="relative z-10 border-t border-[#FF7B00]/25 bg-[#050505]/95">
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="font-mono text-[11px] tracking-[0.18em] text-[#F7F4EF]">
          LITZEE AI
        </div>

        <div className="font-sans text-xs md:text-sm tracking-[0.02em] text-[#E6DFD7]">
          Built with love from Indonesia
        </div>

        <div className="font-mono text-[11px] tracking-[0.14em] text-[#B8B0A6] tabular-nums">
          © 2026 LITZEE.COM
        </div>
      </div>
    </footer>
  );
}
