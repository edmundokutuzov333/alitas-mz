import { imageProps, HERO_SIZES } from "@/lib/media";
import { motion, useTransform } from "framer-motion";
import { RotatingBadge } from "@/components/fx/RotatingBadge";

export function ChefCard({ sx, sy, ready }) {
  const rotateX = useTransform(sy, [-0.5, 0.5], [9, -9]);
  const rotateY = useTransform(sx, [-0.5, 0.5], [-13, 13]);
  const glareX = useTransform(sx, [-0.5, 0.5], ["0%", "100%"]);

  return (
    <motion.div
      className="relative mx-auto w-full max-w-[460px] lg:max-w-[500px]"
      initial={{ opacity: 0, y: 70, rotate: 6 }}
      animate={ready ? { opacity: 1, y: 0, rotate: 0 } : { opacity: 0, y: 70, rotate: 6 }}
      transition={{ duration: 1.15, delay: ready ? 0.35 : 0, ease: [0.16, 1, 0.3, 1] }}
      style={{ perspective: 1200 }}
      data-testid="hero-chef-card"
    >
      <motion.div className="relative aspect-[4/5]" style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}>
        <div className="absolute inset-0 rounded-[2rem] bg-alitas-yellow" style={{ transform: "translateZ(-70px) rotate(-7deg) scale(0.98)" }} aria-hidden="true">
          <span className="absolute -left-2 top-1/2 origin-left -translate-y-1/2 -rotate-90 whitespace-nowrap font-display text-2xl font-black italic tracking-[0.3em] text-asphalt">
            DELIVERY ON ★ DELIVERY ON
          </span>
        </div>
        <div className="absolute inset-0 overflow-hidden rounded-[2rem] border-[3px] border-asphalt bg-[#5c5c5c] shadow-[0_40px_80px_-20px_rgba(0,0,0,.8)]">
          <img {...imageProps("/assets/chef-bags.jpg", HERO_SIZES)} fetchPriority="high" decoding="async" alt="Chef do Alitas, sorridente, com dois sacos amarelos de delivery Alitas" className="h-full w-full object-cover" />
          <div className="chef-spot absolute inset-0" aria-hidden="true" />
          <motion.div aria-hidden="true" className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/15 to-transparent" style={{ left: glareX, x: "-50%" }} />
        </div>
        <div className="absolute -left-3 top-8 -rotate-6 rounded-md bg-alitas-red px-4 py-2 font-display text-2xl font-black italic text-white shadow-[4px_4px_0_#0D0C0C] sm:-left-8" style={{ transform: "translateZ(90px) rotate(-6deg)" }}>
          DELIVERY ON
        </div>
        <div className="absolute bottom-5 left-5 rounded-full bg-asphalt/85 px-4 py-2 font-mono text-xs tracking-[0.2em] text-alitas-yellow backdrop-blur" style={{ transform: "translateZ(60px)" }}>
          @ALITASMZ
        </div>
        <div className="absolute -bottom-8 -right-2 sm:-right-4" style={{ transform: "translateZ(130px)" }}>
          <RotatingBadge />
        </div>
      </motion.div>
    </motion.div>
  );
}
