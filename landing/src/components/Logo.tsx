interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  dark?: boolean;
  showWordmark?: boolean;
}

export function CodiBotMascot({ className = 'w-10 h-10' }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 120 120"
      className={`${className} shrink-0`}
      fill="none"
      aria-hidden="true"
    >
      {/* Side Indigo Ear-Blocks */}
      <rect x="6" y="44" width="14" height="32" rx="7" fill="#4F46E5" stroke="#2B1A10" strokeWidth="4.5" />
      <rect x="100" y="44" width="14" height="32" rx="7" fill="#4F46E5" stroke="#2B1A10" strokeWidth="4.5" />
      {/* Top Antenna */}
      <line x1="60" y1="12" x2="60" y2="24" stroke="#2B1A10" strokeWidth="5" strokeLinecap="round" />
      <circle cx="60" cy="12" r="6.5" fill="#FFD7B8" stroke="#2B1A10" strokeWidth="4" />
      {/* Main Orange Cube-Bot Body */}
      <rect x="17" y="24" width="86" height="78" rx="24" fill="#FF6A13" stroke="#2B1A10" strokeWidth="5" />
      {/* Recessed Ink Screen */}
      <rect x="29" y="39" width="62" height="48" rx="15" fill="#2B1A10" />
      {/* Cheerful Code Eyes '^ ^' and Smile */}
      <path d="M41 61L48 54L55 61" stroke="#FFF8F0" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M65 61L72 54L79 61" stroke="#FFF8F0" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M51 73C54.5 77 65.5 77 69 73" stroke="#FFD7B8" strokeWidth="4.5" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ size = 'md', dark = false, showWordmark = true }: LogoProps) {
  const boxSize = size === 'sm' ? 'w-9 h-9' : size === 'lg' ? 'w-12 h-12' : 'w-10 h-10';
  const textSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <CodiBotMascot className={boxSize} />
      {showWordmark && (
        <span
          className={`font-display ${textSize} tracking-tight leading-none ${
            dark ? 'text-[#FFF8F0]' : 'text-[#2B1A10]'
          }`}
        >
          <span className="font-extrabold">Codium</span>{' '}
          <span className="font-semibold opacity-80">School</span>
        </span>
      )}
    </span>
  );
}
