export function TopBar() {
  return (
    <header className="fixed top-0 left-0 right-0 z-30 pointer-events-none bg-gradient-to-b from-[#050505]/95 via-[#050505]/55 to-transparent">
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-5 flex items-center justify-between">
        {/* Custom Geometric Litzee AI Wordmark */}
        <div className="pointer-events-auto flex items-center gap-3 whitespace-nowrap shrink-0">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="shrink-0"
          >
            <circle cx="12" cy="12" r="9.5" stroke="#FF7B00" strokeOpacity="0.6" strokeWidth="1.1" />
            <ellipse
              cx="12"
              cy="12"
              rx="9.5"
              ry="3.8"
              transform="rotate(-28 12 12)"
              stroke="#FFC285"
              strokeOpacity="0.85"
              strokeWidth="1.1"
            />
            <circle cx="12" cy="12" r="2.3" fill="#FF8C24" />
          </svg>
          <span className="font-serif text-xl md:text-2xl tracking-[0.04em] text-[#F7F4EF] font-medium">
            Litzee AI
          </span>
        </div>
      </div>
    </header>
  );
}
