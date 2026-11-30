import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search, X } from "lucide-react";
import { CATEGORIES, IG, MENU } from "@/data/brand";
import { InstagramIcon, StarIcon } from "@/components/icons";
import { SectionHeading } from "@/components/fx/SectionHeading";
import { MenuCard } from "./MenuCard";

function Tabs({ value, onChange }) {
  return (
    <div className="no-scrollbar -mx-5 mt-10 overflow-x-auto px-5 sm:mx-0 sm:px-0" data-lenis-prevent-horizontal>
      <div className="flex w-max gap-2" role="group" aria-label="Categorias do menu">
        {CATEGORIES.map((c) => {
          const active = value === c.id;
          return (
            <button
              key={c.id}
              type="button"
              aria-pressed={active}
              data-testid={`menu-category-tab-${c.id}`}
              onClick={() => onChange(c.id)}
              className={`relative h-12 whitespace-nowrap rounded-full px-5 font-display text-lg font-extrabold uppercase italic tracking-wide transition-colors ${active ? "text-asphalt" : "text-zinc-200 hover:text-alitas-yellow"}`}
            >
              {active && <motion.span layoutId="menu-tab-pill" className="absolute inset-0 rounded-full bg-alitas-yellow" transition={{ type: "spring", stiffness: 380, damping: 30 }} />}
              {!active && <span className="absolute inset-0 rounded-full border border-white/15" aria-hidden="true" />}
              <span className="relative">{c.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

const DessertsCard = () => (
  <motion.a
    layout
    key="desserts-link"
    href={IG.desserts}
    target="_blank"
    rel="noopener noreferrer"
    data-testid="menu-desserts-instagram-link"
    initial={{ opacity: 0, y: 40 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, scale: 0.9 }}
    whileHover={{ y: -6, rotate: -1 }}
    className="halftone-ink relative flex min-h-[320px] flex-col justify-between overflow-hidden rounded-[1.75rem] bg-alitas-yellow p-7 text-asphalt"
  >
    <StarIcon className="absolute -right-8 -top-8 h-40 w-40 text-alitas-red/20" />
    <p className="font-mono text-xs tracking-[0.25em]">O LADO DOCE DO FOGO</p>
    <div>
      <h3 className="font-display text-6xl font-black uppercase italic leading-[0.85]">Alitas<br />Desserts</h3>
      <p className="mt-3 max-w-xs text-sm font-medium">Sobremesas e novidades da casa estão no Instagram. Menu completo [a confirmar].</p>
    </div>
    <span className="inline-flex w-fit items-center gap-2 rounded-full bg-asphalt px-5 py-3 font-display text-lg font-extrabold italic text-alitas-yellow">
      <InstagramIcon className="h-5 w-5" /> @alitas.desserts
    </span>
  </motion.a>
);

import { filterMenu } from "@/lib/menu-filter";

export default function Menu() {
  const [cat, setCat] = useState("all");
  const [query, setQuery] = useState("");
  const [price, setPrice] = useState("all");
  const [spice, setSpice] = useState("all");
  const [sort, setSort] = useState("featured");
  const reset = () => { setCat("all"); setQuery(""); setPrice("all"); setSpice("all"); setSort("featured"); };
  const items = useMemo(() => filterMenu(MENU, { cat, query, price, spice, sort }), [cat, query, price, spice, sort]);
  const showDesserts = !query.trim() && price === "all" && spice === "all" && (cat === "all" || cat === "sobremesas");

  return (
    <section id="menu" data-testid="menu-section" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading eyebrow="O MENU · LAS MEJORES" title={["Escolhe", "o teu fogo"]} />
          <div className="max-w-md space-y-3 text-sm text-zinc-300">
            <p className="flex items-center gap-2">
              <StarIcon className="h-4 w-4 text-alitas-red" /> Estrelas = nível de picante (de 1 a 5).
            </p>
            <p>Preços confirmados no site: combos, Picanha Burger e Mexican Burger. O resto a loja confirma no WhatsApp.</p>
          </div>
        </div>
        <motion.div className="mt-8 flex max-w-lg items-center gap-3 rounded-full border border-white/20 bg-asphalt-2 px-5 py-3 focus-within:border-alitas-yellow" initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <Search aria-hidden="true" className="h-5 w-5 shrink-0 text-alitas-yellow" />
          <input type="search" aria-label="Pesquisar no menu" data-testid="menu-search" value={query} maxLength={100} onChange={(e) => setQuery(e.target.value)} placeholder="Procura o teu favorito" className="min-w-0 flex-1 bg-transparent text-base outline-none" />
          {query && <button type="button" onClick={() => setQuery("")} aria-label="Limpar pesquisa" className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/20"><X className="h-4 w-4" /></button>}
        </motion.div>
        <Tabs value={cat} onChange={setCat} />
        <div className="alitas-menu-filters mt-5 flex flex-wrap items-end gap-3">
          <label>Preço<select data-testid="menu-price-filter" value={price} onChange={e => setPrice(e.target.value)}><option value="all">Todos os preços</option><option value="known">Preço confirmado</option><option value="pending">A confirmar</option></select></label>
          <label>Picante<select data-testid="menu-spice-filter" value={spice} onChange={e => setSpice(e.target.value)}><option value="all">Todos os níveis</option><option value="mild">Sem picante / suave</option><option value="medium">Médio / picante</option><option value="hot">Muito picante</option></select></label>
          <label>Ordenar<select data-testid="menu-sort" value={sort} onChange={e => setSort(e.target.value)}><option value="featured">Em destaque</option><option value="price-asc">Preço crescente</option><option value="price-desc">Preço decrescente</option><option value="spice">Mais picantes</option></select></label>
          {(query || cat !== "all" || price !== "all" || spice !== "all" || sort !== "featured") && <button type="button" onClick={reset} className="min-h-11 px-2 text-sm text-alitas-yellow underline">Limpar filtros</button>}
        </div>
        <p role="status" className="mt-3 font-mono text-xs text-zinc-400">{items.length} {items.length === 1 ? "produto" : "produtos"}</p>
        {!items.length && !showDesserts && <div className="mt-6 rounded-2xl border border-white/15 p-6"><p>Nenhum produto encontrado.</p><button type="button" onClick={reset} className="mt-3 text-alitas-yellow underline">Ver todo o menu</button></div>}
        <motion.div layout="position" className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3" data-testid="menu-grid">
          <AnimatePresence mode="popLayout" initial={false}>
            {items.map((item, i) => (
              <MenuCard key={item.id} item={item} index={i} />
            ))}
            {showDesserts && <DessertsCard key="desserts-link" />}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
