interface AudioWaveProps {
  className?: string;
}

export function AudioWave({ className = '' }: AudioWaveProps) {
  return (
    <span className={`inline-flex items-center gap-[2px] h-3.5 ${className}`} aria-hidden="true">
      <span className="w-[2.5px] h-full rounded-full bg-current animate-bar-1" />
      <span className="w-[2.5px] h-full rounded-full bg-current animate-bar-2" />
      <span className="w-[2.5px] h-full rounded-full bg-current animate-bar-3" />
    </span>
  );
}
