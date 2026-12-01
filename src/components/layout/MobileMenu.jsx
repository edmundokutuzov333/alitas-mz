import { BRAND_MEDIA, imageProps } from "@/lib/media";
import { useRef } from "react";
import { useDialogFocus } from "@/hooks/useDialogFocus";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { SOCIALS } from "@/data/brand";
import { SOCIAL_ICON, StarIcon } from "@/components/icons";

export function MobileMenu({ open, onClose, onExitComplete, go, links }) {
  const reduce = useReducedMotion();
  const dialogRef = useRef(null);
  useDialogFocus(open, dialogRef, onClose, {restore:false});
  return (
    <AnimatePresence onExitComplete={onExitComplete}>
      {open && (
        <motion.div
          ref={dialogRef} role="dialog" aria-modal="true" aria-label="Menu principal" tabIndex={-1}
          data-testid="mobile-menu"
          data-lenis-prevent
          className="fixed inset-0 z-[65] flex flex-col overflow-y-auto overscroll-contain bg-alitas-red px-6 pb-10 pt-5"
          initial={reduce ? false : { clipPath: "polygon(0 0, 100% 0, 100% 0, 0 0)" }}
          animate={{ clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%)" }}
          exit={{ clipPath: "polygon(0 0, 100% 0, 100% 0, 0 0)" }}
          transition={{ duration: reduce ? 0 : 0.55, ease: [0.7, 0, 0.2, 1] }}
        >
          <div className="flex items-center justify-between">
            <img {...imageProps(BRAND_MEDIA.logo, "100px", 160)} alt="Alitas" className="h-10 w-auto" />
            <button type="button" data-dialog-initial data-testid="mobile-menu-close" onClick={onClose} aria-label="Fechar menu" className="grid h-12 w-12 place-items-center rounded-full bg-asphalt text-white">
              <X className="h-6 w-6" />
            </button>
          </div>
          <ul className="mt-10 flex flex-col gap-1">
            {links.map((l, i) => (
              <motion.li key={l.id} initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.06, ease: [0.16, 1, 0.3, 1], duration: 0.6 }}>
                <button
                  type="button"
                  data-testid={`mobile-menu-link-${l.id}`}
                  onClick={() => go(l.id)}
                  className="flex w-full items-center gap-4 py-1 text-left font-display text-6xl font-black uppercase italic leading-none text-white"
                >
                  <StarIcon className="h-6 w-6 text-alitas-yellow" />
                  {l.label}
                </button>
              </motion.li>
            ))}
          </ul>
          <div className="mt-auto flex flex-wrap gap-2 pt-10">
            {SOCIALS.slice(0, 4).concat(SOCIALS.slice(4)).map((s) => {
              const Icon = SOCIAL_ICON[s.kind];
              return (
                <a key={s.id} href={s.url} target="_blank" rel="noopener noreferrer" data-testid={`mobile-menu-social-${s.id}`} aria-label={`${s.sub} ${s.label}`} className="grid h-12 w-12 place-items-center rounded-full bg-asphalt text-white">
                  <Icon className="h-5 w-5" />
                </a>
              );
            })}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
