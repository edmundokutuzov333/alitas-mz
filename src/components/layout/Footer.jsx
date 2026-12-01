import { BRAND_MEDIA, imageProps } from "@/lib/media";
import { motion } from "framer-motion";
import { ArrowUp, Flame, Phone } from "lucide-react";
import { SOCIALS, STORES } from "@/data/brand";
import { SOCIAL_ICON, WhatsAppIcon } from "@/components/icons";
import { telLink, waLink } from "@/lib/whatsapp";
import { scrollToId } from "@/lib/scroll";
import { SoundToggle } from "./SoundToggle";

function StoreContacts() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {STORES.map((s) => (
        <div key={s.id} data-testid={`footer-store-${s.id}`}>
          <p className="inline-block -skew-x-6 bg-alitas-red px-3 py-1 font-display text-xl font-black uppercase italic text-white">{s.name}</p>
          <a href={telLink(s.call)} className="mt-3 flex min-h-[40px] items-center gap-2 text-sm text-zinc-200 hover:text-alitas-yellow" data-testid={`footer-call-${s.id}`}>
            <Phone className="h-4 w-4 text-alitas-yellow" /> {s.call}
          </a>
          <a href={waLink(s.whatsapp)} target="_blank" rel="noopener noreferrer" className="flex min-h-[40px] items-center gap-2 text-sm text-zinc-200 hover:text-alitas-yellow" data-testid={`footer-whatsapp-${s.id}`}>
            <WhatsAppIcon className="h-4 w-4 text-alitas-yellow" /> {s.whatsapp}
          </a>
        </div>
      ))}
    </div>
  );
}

export default function Footer({ onReplay }) {
  const year = new Date().getFullYear();
  return (
    <footer id="contactos" data-testid="site-footer" className="relative overflow-hidden border-t border-white/10 bg-asphalt pb-28 pt-20 md:pb-12">
      <div className="halftone pointer-events-none absolute inset-0 opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent_70%)]" aria-hidden="true" />
      <div className="relative mx-auto max-w-[1440px] px-5 sm:px-8">
        <motion.div
          className="relative mx-auto w-full max-w-4xl"
          initial={{ opacity: 0, scale: 0.85, rotateX: 40 }}
          whileInView={{ opacity: 1, scale: 1, rotateX: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          style={{ transformPerspective: 900 }}
        >
          <img {...imageProps(BRAND_MEDIA.logo, "(min-width: 960px) 896px, calc(100vw - 40px)", 960)} data-testid="footer-brand-logo" alt="Alitas — Las Mejores Alitas Picantes" className="block w-full h-auto" loading="lazy" decoding="async" onLoad={event=>event.currentTarget.parentElement?.style.setProperty("--alitas-logo-mask", `url("${event.currentTarget.currentSrc}")`)} />
          <span className="logo-shine absolute inset-0" style={{ WebkitMaskImage: "var(--alitas-logo-mask, linear-gradient(transparent,transparent))", maskImage: "var(--alitas-logo-mask, linear-gradient(transparent,transparent))" }} aria-hidden="true" />
        </motion.div>

        <div className="mt-16 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="font-mono text-xs tracking-[0.3em] text-alitas-yellow">LIGA OU MANDA WHATSAPP</p>
            <div className="mt-6">
              <StoreContacts />
            </div>
          </div>
          <div className="lg:col-span-4">
            <p className="font-mono text-xs tracking-[0.3em] text-alitas-yellow">SEGUE O FOGO</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {SOCIALS.map((s) => {
                const Icon = SOCIAL_ICON[s.kind];
                return (
                  <a key={s.id} href={s.url} target="_blank" rel="noopener noreferrer" data-testid={`footer-social-${s.id}`} className="chip-link">
                    <Icon className="h-4 w-4" /> {s.label}
                  </a>
                );
              })}
            </div>
            <div className="mt-8 flex items-center gap-4">
              <img {...imageProps(BRAND_MEDIA.halal, "64px", 160)} alt="Selo Certificado Halal" className="h-16 w-16 shrink-0 object-contain" loading="lazy" />
              <p className="text-sm text-zinc-300">Certificado Halal.</p>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-wrap items-center gap-3 border-t border-white/10 pt-8">
          <button type="button" onClick={onReplay} data-testid="reignite-footer-button" className="btn-yellow h-12 text-lg">
            <Flame className="h-5 w-5" /> Repetir a ignição
          </button>
          <SoundToggle testid="footer-sound-toggle" />
          <button type="button" onClick={() => scrollToId("top")} data-testid="footer-back-to-top" className="chip-link">
            <ArrowUp className="h-4 w-4" /> Voltar ao topo
          </button>
        </div>
        <div className="mt-8 flex flex-col justify-between gap-2 text-xs text-zinc-400 sm:flex-row">
          <p>© {year} ALITAS · Las Mejores Alitas Picantes · Maputo · Matola</p>
          <p>Preços e disponibilidade confirmados pela loja no WhatsApp.</p>
        </div>
        <div className="mt-6 flex flex-wrap items-baseline justify-center gap-x-1.5 gap-y-1 border-t border-white/10 pt-5 text-center text-xs text-zinc-400" data-testid="footer-oryon-credit">
          <span>Idealizado e desenvolvido pela</span>
          <span className="font-display text-base font-bold tracking-wide text-alitas-yellow">Oryon Mozambique<sup className="ml-0.5 text-[0.65em]">™</sup></span>
        </div>
      </div>
    </footer>
  );
}
