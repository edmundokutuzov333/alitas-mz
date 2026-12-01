import { STORES } from "@/data/brand";
import { storeStatus } from "@/lib/hours";
import { useMaputoNow } from "@/hooks/useMaputoNow";
import { scrollToId } from "@/lib/scroll";

export function OpenNow() {
  const now = useMaputoNow();
  const open = STORES.filter((s) => storeStatus(s, now).state === "open");
  const unknown = STORES.some(s => storeStatus(s, now).state === "unknown");
  const label = open.length ? `${open.length} ${open.length === 1 ? "loja aberta" : "lojas abertas"} agora` : unknown ? "Horários a confirmar" : "Lojas fechadas agora";

  return (
    <button
      type="button"
      onClick={() => scrollToId("lojas")}
      data-testid="hero-open-now"
      className="group inline-flex max-w-full flex-wrap items-center gap-x-3 gap-y-1 rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-left backdrop-blur transition-colors hover:border-alitas-yellow"
    >
      <span className="relative flex h-3 w-3 shrink-0">
        {open.length > 0 && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-alitas-yellow opacity-75" />}
        <span className={`relative inline-flex h-3 w-3 rounded-full ${open.length ? "bg-alitas-yellow" : "bg-alitas-red"}`} />
      </span>
      <span className="font-display text-lg font-extrabold uppercase italic tracking-wide text-white">{label}</span>
      <span className="text-xs text-zinc-300">{open.length ? open.map((s) => s.short).join(" · ") : "Vê os horários"} — ver lojas</span>
    </button>
  );
}
