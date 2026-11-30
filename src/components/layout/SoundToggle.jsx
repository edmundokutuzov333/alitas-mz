import { Volume2, VolumeX } from "lucide-react";
import { useSound } from "@/context/SoundContext";

export function SoundToggle({ testid = "audio-toggle-button", className = "" }) {
  const { enabled, toggle } = useSound();
  return (
    <button
      type="button"
      data-testid={testid}
      onClick={toggle}
      aria-pressed={enabled}
      aria-label={enabled ? "Desligar som" : "Ligar som"}
      title={enabled ? "Som ligado" : "Som desligado"}
      className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border transition-colors ${
        enabled ? "border-alitas-yellow bg-alitas-yellow text-asphalt" : "border-white/20 bg-white/5 text-zinc-100 hover:border-alitas-yellow hover:text-alitas-yellow"
      } ${className}`}
    >
      {enabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
    </button>
  );
}
