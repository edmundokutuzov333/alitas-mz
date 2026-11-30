import { useId } from "react";
import { BoltIcon } from "@/components/icons";

export function RotatingBadge({ text = "LAS MEJORES ★ ALITAS PICANTES ★ ", className = "" }) {
  const id = useId().replace(/:/g, "");
  return (
    <div className={`relative grid h-28 w-28 place-items-center rounded-full bg-alitas-red text-white shadow-[0_10px_40px_rgba(230,38,31,.55)] ring-4 ring-asphalt sm:h-36 sm:w-36 ${className}`}>
      <svg viewBox="0 0 100 100" className="spin-slow absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <path id={`badge-${id}`} d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0" />
        </defs>
        <text fontFamily="Barlow Condensed, sans-serif" fontSize="11" fontWeight="800" letterSpacing="1.6" fill="#FFF4DC">
          <textPath href={`#badge-${id}`}>{text}</textPath>
        </text>
      </svg>
      <BoltIcon className="h-10 w-7 text-alitas-yellow" />
    </div>
  );
}
