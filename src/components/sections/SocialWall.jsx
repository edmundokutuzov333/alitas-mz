import { imageProps } from "@/lib/media";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { GALLERY_BOTTOM, GALLERY_TOP, GOOGLE_URL, SOCIALS } from "@/data/brand";
import { SOCIAL_ICON, StarIcon } from "@/components/icons";
import { SectionHeading } from "@/components/fx/SectionHeading";

function GalleryRow({ images, dur, reverse, testid }) {
  const loop = [...images, ...images];
  return (
    <div className="pause-on-hover overflow-hidden" data-testid={testid}>
      <div className={`marquee flex w-max ${reverse ? "marquee-reverse" : ""}`} style={{ "--dur": `${dur}s` }}>
        {loop.map((img, i) => (
          <figure key={`${img.src}-${i}`} className="w-[62vw] shrink-0 pr-4 sm:w-[300px]" aria-hidden={i >= images.length ? "true" : undefined}>
            <div className="aspect-[4/5] overflow-hidden rounded-2xl border border-white/10 bg-asphalt-2">
              <img {...imageProps(img.src, "(min-width: 640px) 284px, 58vw", 320)} decoding="async" alt={i >= images.length ? "" : img.alt} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 hover:scale-105" />
            </div>
          </figure>
        ))}
      </div>
    </div>
  );
}

function SocialLink({ s, i }) {
  const Icon = SOCIAL_ICON[s.kind];
  return (
    <motion.a
      href={s.url}
      target="_blank"
      rel="noopener noreferrer"
      data-testid={`social-link-${s.id}`}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, delay: i * 0.05 }}
      whileHover={{ y: -4 }}
      className="group flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-asphalt-2 p-5 transition-colors hover:border-alitas-yellow"
    >
      <span className="flex items-center gap-4">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-alitas-red text-white transition-colors group-hover:bg-alitas-yellow group-hover:text-asphalt">
          <Icon className="h-5 w-5" />
        </span>
        <span>
          <span className="block font-display text-2xl font-black italic leading-none">{s.label}</span>
          <span className="mt-1 block text-xs text-zinc-300">{s.sub}</span>
        </span>
      </span>
      <ArrowUpRight className="h-5 w-5 text-zinc-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-alitas-yellow" />
    </motion.a>
  );
}

export default function SocialWall() {
  return (
    <section id="social" data-testid="social-section" className="relative overflow-hidden py-24 sm:py-32">
      <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-6 px-5 sm:px-8 lg:flex-row lg:items-end">
        <SectionHeading eyebrow="+47 MIL NO INSTAGRAM · @ALITASMZ" title={["Segue", "o fogo"]} />
        <p className="max-w-md text-base text-zinc-300">Cartazes, novidades e promoções saem primeiro nas redes. Segue a conta da tua loja.</p>
      </div>
      <div className="mt-14 space-y-4 -rotate-1">
        <GalleryRow images={GALLERY_TOP} dur={55} testid="social-gallery-top" />
        <GalleryRow images={GALLERY_BOTTOM} dur={65} reverse testid="social-gallery-bottom" />
      </div>
      <div className="mx-auto mt-16 grid max-w-[1440px] gap-3 px-5 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
        {SOCIALS.map((s, i) => (
          <SocialLink key={s.id} s={s} i={i} />
        ))}
        <motion.a
          href={GOOGLE_URL}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="social-google-link"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          whileHover={{ y: -4 }}
          className="flex flex-col justify-between gap-3 rounded-2xl bg-alitas-yellow p-5 text-asphalt"
        >
          <span className="flex gap-1 text-alitas-red">
            {[0, 1, 2, 3, 4].map((n) => (
              <StarIcon key={n} className="h-5 w-5" />
            ))}
          </span>
          <span className="font-display text-2xl font-black uppercase italic leading-none">Já provaste? Conta no Google</span>
          <span className="flex items-center gap-1 text-xs font-semibold">
            Ver e deixar avaliação <ArrowUpRight className="h-4 w-4" />
          </span>
        </motion.a>
      </div>
    </section>
  );
}
