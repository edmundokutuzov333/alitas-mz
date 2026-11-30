import { useState } from "react";
import { motion } from "framer-motion";
import { IG, STORES } from "@/data/brand";
import { useMaputoNow } from "@/hooks/useMaputoNow";
import { scroller } from "@/lib/scroll";
import { InstagramIcon } from "@/components/icons";
import { SectionHeading } from "@/components/fx/SectionHeading";
import { StoreMap } from "./StoreMap";
import { StoreCard } from "./StoreCard";

function DessertsCard() {
  return (
    <motion.a
      href={IG.desserts}
      target="_blank"
      rel="noopener noreferrer"
      data-testid="store-card-desserts"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      whileHover={{ y: -4 }}
      className="flex flex-wrap items-center justify-between gap-4 rounded-[1.75rem] bg-alitas-cream p-6 text-asphalt sm:p-7"
    >
      <div>
        <p className="font-mono text-xs tracking-[0.25em] text-alitas-red">O LADO DOCE</p>
        <h3 className="mt-1 font-display text-4xl font-black uppercase italic leading-none sm:text-5xl">Alitas Desserts</h3>
        <p className="mt-2 text-sm">Produtos, preços e horário [a confirmar] — novidades no Instagram.</p>
      </div>
      <span className="inline-flex items-center gap-2 rounded-full bg-asphalt px-5 py-3 font-display text-lg font-extrabold italic text-alitas-yellow">
        <InstagramIcon className="h-5 w-5" /> @alitas.desserts
      </span>
    </motion.a>
  );
}

export default function Stores() {
  const [active, setActive] = useState(STORES[0].id);
  const now = useMaputoNow();
  const selectFromMap = (id) => {
    setActive(id);
    const el = document.getElementById(`store-${id}`);
    if (el && window.innerWidth < 1024) scroller.lenis ? scroller.lenis.scrollTo(el, { offset: -90 }) : el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="lojas" data-testid="stores-section" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeading eyebrow="ONDE ESTAMOS" title={["A família", "Alitas"]} />
          <p className="max-w-md text-base text-zinc-300">Quatro lojas entre Maputo e Matola — e o lado doce, o Alitas Desserts. Liga, manda WhatsApp ou abre o caminho no Google Maps.</p>
        </div>
        <div className="mt-14 grid gap-8 lg:grid-cols-12">
          <div className="self-start lg:sticky lg:top-28 lg:col-span-6">
            <StoreMap active={active} onSelect={selectFromMap} now={now} />
          </div>
          <div className="grid gap-5 lg:col-span-6">
            {STORES.map((s) => (
              <StoreCard key={s.id} store={s} active={active === s.id} onFocus={() => setActive(s.id)} now={now} />
            ))}
            <DessertsCard />
          </div>
        </div>
      </div>
    </section>
  );
}
