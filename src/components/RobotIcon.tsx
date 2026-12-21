interface RobotIconProps {
  className?: string;
}

export function RobotIcon({ className = "h-8 w-8" }: RobotIconProps) {
  return (
    <img
      src="/avatar.png"
      alt="Codium School"
      className={`${className} rounded-xl object-cover`}
    />
  );
}
