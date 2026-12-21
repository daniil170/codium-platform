interface RobotIconProps {
  className?: string;
}

export function RobotIcon({ className = "h-8 w-8" }: RobotIconProps) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M60 14v12" />
      <circle cx="60" cy="10" r="4" />
      <rect x="24" y="28" width="72" height="58" rx="16" />
      <path d="M16 48v18M104 48v18" />
      <circle cx="44" cy="54" r="6" />
      <circle cx="76" cy="54" r="6" />
      <path d="M46 72c5 5 23 5 28 0" />
    </svg>
  );
}
