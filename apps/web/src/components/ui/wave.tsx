// Two periods of the wave per half, so sliding the 200%-wide SVG by -50% loops.
const wavePath =
  'M0 20 Q180 0 360 20 T720 20 T1080 20 T1440 20 T1800 20 T2160 20 T2520 20 T2880 20 V40 H0 Z';

export function Wave({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 2880 40"
      preserveAspectRatio="none"
      className={`absolute left-0 w-[200%] ${className ?? ''}`}
    >
      <path d={wavePath} />
    </svg>
  );
}
