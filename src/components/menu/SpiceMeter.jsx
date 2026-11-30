import { SPICE_LABEL } from "@/data/brand";
import { StarIcon } from "@/components/icons";

export function SpiceMeter({ level }) {
  return (
    <div className="flex items-center gap-1" aria-label={`Picante: ${level} de 5`} data-testid="spice-meter">
      {[1, 2, 3, 4, 5].map((n) => (
        <StarIcon key={n} className={`h-5 w-5 ${n <= level ? "text-alitas-red drop-shadow-[0_0_6px_rgba(230,38,31,.6)]" : "text-white/15"}`} />
      ))}
      <span className="ml-2 font-mono text-xs uppercase tracking-[0.15em] text-zinc-300">{SPICE_LABEL[level]}</span>
    </div>
  );
}
