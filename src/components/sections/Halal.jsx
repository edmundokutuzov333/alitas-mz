import { BRAND_MEDIA, imageProps } from "@/lib/media";
import { motion } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import { SectionHeading } from "@/components/fx/SectionHeading";

function Seal() {
  return (
    <div className="relative grid h-[300px] w-[300px] place-items-center sm:h-[400px] sm:w-[400px]" style={{ perspective: 1000 }}>
      <div
        aria-hidden="true"
        className="spin-slow absolute inset-0 rounded-full"
        style={{
          background: "repeating-conic-gradient(from 0deg, rgba(255,212,0,.18) 0deg 6deg, transparent 6deg 18deg)",
          WebkitMaskImage: "radial-gradient(circle, black 30%, transparent 70%)",
          maskImage: "radial-gradient(circle, black 30%, transparent 70%)",
        }}
      />
      <motion.div
        data-testid="halal-seal"
        initial={{ rotateY: -200, scale: 0.6, opacity: 0 }}
        whileInView={{ rotateY: 0, scale: 1, opacity: 1 }}
        viewport={{ once: true, amount: 0.15 }}
        whileHover={{ rotateY: 20, rotateX: -10, scale: 1.04 }}
        transition={{ type: "spring", stiffness: 55, damping: 12 }}
        className="relative h-56 w-56 overflow-hidden rounded-full shadow-[0_0_90px_rgba(255,212,0,.35)] ring-8 ring-alitas-yellow sm:h-72 sm:w-72"
      >
        <img {...imageProps(BRAND_MEDIA.halal, "(min-width: 640px) 288px, 224px", 288)} decoding="async" alt="Selo Certificado Halal presente nos cartazes do Alitas" className="h-full w-full object-contain" loading="lazy" />
        <span className="shine-sweep absolute inset-0" aria-hidden="true" />
      </motion.div>
    </div>
  );
}

export default function Halal() {
  return (
    <section id="halal" data-testid="halal-section" className="relative overflow-hidden py-24 sm:py-32">
      <div className="mx-auto grid max-w-[1440px] items-center gap-12 px-5 sm:px-8 lg:grid-cols-12">
        <div className="flex justify-center lg:col-span-5">
          <Seal />
        </div>
        <div className="lg:col-span-7">
          <SectionHeading eyebrow="CONFIANÇA À MESA" title={["Certificado", "Halal"]} />
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="mt-6 max-w-xl text-base text-zinc-300 sm:text-lg"
          >
            O Alitas é Certificado Halal. O selo está em cada cartaz — porque confiança também se serve, e aqui serve-se quente.
          </motion.p>
          <div className="mt-8 flex flex-wrap gap-3">
            {["Certificado Halal", "Selo em cada cartaz", "Maputo · Matola"].map((t) => (
              <span key={t} className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 font-display text-lg font-extrabold uppercase italic text-zinc-100">
                <ShieldCheck className="h-5 w-5 text-alitas-yellow" /> {t}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
