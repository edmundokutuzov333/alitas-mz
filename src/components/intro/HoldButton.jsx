import { motion } from "framer-motion";
import { ChiliIcon } from "@/components/icons";

const STAGES = ["SUAVE", "PICANTE", "TXONADO$"];
export const RING = 2 * Math.PI * 46;
const LABEL = {
  idle: "SEGURA PARA ACENDER",
  holding: "A AQUECER… NÃO LARGUES!",
  cooling: "QUASE! SEGURA OUTRA VEZ",
  auto: "A ACENDER…",
};
const isActionKey = (e) => e.key === " " || e.key === "Enter";

export function HoldButton({ btnRef, ringRef, pctRef, stage, hint, hidden, onPress, onRelease }) {
  return (
    <motion.div
      className="mt-6 flex flex-col items-center gap-4 sm:mt-7"
      initial={{ opacity: 0, y: 30 }}
      animate={hidden ? { opacity: 0, scale: 0.85, y: 10 } : { opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, delay: hidden ? 0 : 0.3 }}
      style={{ pointerEvents: hidden ? "none" : "auto" }}
    >
      <button
        ref={btnRef}
        data-dialog-initial={hint !== "auto" ? "" : undefined}
        type="button"
        data-testid="ignition-button-hold"
        aria-label="Segura para acender o site"
        disabled={hint === "auto" || hidden}
        className="relative grid h-36 w-36 touch-none select-none place-items-center rounded-full outline-none [-webkit-touch-callout:none] focus-visible:ring-4 focus-visible:ring-alitas-yellow/60 sm:h-40 sm:w-40"
        onPointerDown={onPress}
        onPointerUp={onRelease}
        onBlur={onRelease}
        onPointerCancel={onRelease}
        onLostPointerCapture={onRelease}
        onKeyDown={(e) => {
          if (!isActionKey(e)) return;
          e.preventDefault();
          if (!e.repeat) onPress(e);
        }}
        onKeyUp={(e) => isActionKey(e) && onRelease()}
        onContextMenu={(e) => e.preventDefault()}
      >
        {hint === "idle" && <span className="ign-pulse absolute inset-0 rounded-full border-2 border-alitas-yellow/60" aria-hidden="true" />}
        <span className="ign-core absolute inset-2 rounded-full border border-white/10 bg-asphalt-2" aria-hidden="true" />
        <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden="true">
          <defs>
            <linearGradient id="ign-ring" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#FFD400" />
              <stop offset=".55" stopColor="#FF5722" />
              <stop offset="1" stopColor="#E6261F" />
            </linearGradient>
          </defs>
          <circle cx="50" cy="50" r="46" fill="none" stroke="rgba(255,255,255,.1)" strokeWidth="3" />
          <circle ref={ringRef} cx="50" cy="50" r="46" fill="none" stroke="url(#ign-ring)" strokeWidth="5" strokeLinecap="round" strokeDasharray={RING} strokeDashoffset={RING} />
        </svg>
        <span className="relative h-16 w-16 sm:h-[4.5rem] sm:w-[4.5rem]" aria-hidden="true">
          <ChiliIcon className="absolute inset-0 h-full w-full text-zinc-400" />
          <ChiliIcon hot className="ign-hot absolute inset-0 h-full w-full" />
        </span>
      </button>

      <p className="text-center font-display text-2xl font-extrabold italic tracking-[0.12em] sm:text-3xl" aria-live="polite" data-testid="ignition-hint">
        {LABEL[hint]}
      </p>

      <div className="flex items-center gap-2 font-mono text-xs" data-testid="ignition-meter">
        {STAGES.map((s, i) => {
          const on = hint !== "idle" && i <= stage;
          const cls = on ? (i === 2 ? "border-alitas-red bg-alitas-red text-white" : "border-alitas-yellow text-alitas-yellow") : "border-white/15 text-zinc-400";
          return (
            <span key={s} className={`rounded-full border px-3 py-1 transition-colors duration-300 ${cls}`}>
              {s}
            </span>
          );
        })}
        <span className="ml-1 tabular-nums text-zinc-300">
          <span ref={pctRef}>000</span>%
        </span>
      </div>
      <p className="hidden text-xs text-zinc-400 sm:block">Mantém o botão pressionado — ou segura a tecla espaço.</p>
    </motion.div>
  );
}
