import { BRAND_MEDIA, imageProps, HERO_SIZES } from "@/lib/media";
import { Component, lazy, Suspense, type ReactNode } from "react";
import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import capturedCSS from "../styles/site.css?url";
import experienceCSS from "../styles/experience.css?url";
import { MENU, STORES } from "../data/brand.js";

// The experience relies on canvas, Web Audio, Lenis and browser storage, so it renders on the client only.
const AlitasApp = lazy(() => import("../components/AlitasApp.jsx"));

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ALITAS · Las Mejores Alitas Picantes | Maputo & Matola" },
      { name: "description", content: "Alitas, burgers, burritos e combos em Maputo e Matola. Monta o teu pedido e envia à loja pelo WhatsApp." },
      { property: "og:title", content: "ALITAS · Maputo & Matola" },
      { property: "og:description", content: "Las mejores alitas picantes. Menu, combos e delivery em Maputo e Matola." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:locale", content: "pt_MZ" },
      { property: "og:url", content: "https://alitas-mz.vercel.app/" },
      { property: "og:image", content: "https://alitas-mz.vercel.app/assets/chef-bags.jpg" },
      { property: "og:image:alt", content: "Chef Alitas com os sacos amarelos Delivery ON" },
      { name: "twitter:image", content: "https://alitas-mz.vercel.app/assets/chef-bags.jpg" },
      { name: "twitter:title", content: "ALITAS · Maputo & Matola" },
      { name: "twitter:description", content: "Alitas, burgers, burritos e combos. Delivery ON." },
    ],
    links: [
      { rel: "stylesheet", href: capturedCSS },
      { rel: "stylesheet", href: experienceCSS },
      { rel: "canonical", href: "https://alitas-mz.vercel.app/" },
      { rel: "preload", as: "image", href: imageProps("/assets/chef-bags.jpg", HERO_SIZES).src, imageSrcSet: imageProps("/assets/chef-bags.jpg", HERO_SIZES).srcSet, imageSizes: HERO_SIZES, fetchPriority: "high" },
    ],
  }),
  staticData: { importedDocument: { html: { lang: "pt-MZ" }, body: {} } },
  component: Index,
});

// Useful server-rendered document while the interactive experience hydrates,
// including direct store contacts for visitors with JavaScript disabled.
function Splash({ recovered = false }: { recovered?: boolean }) {
  return (
    <main className="min-h-screen bg-asphalt px-5 py-12 text-white" aria-label="Alitas MZ">
      <div className="mx-auto max-w-4xl">
        <img {...imageProps(BRAND_MEDIA.logo, "160px", 160)} alt="Alitas" className="w-40" />
        <h1 className="mt-6 font-display text-5xl font-black uppercase italic">Alitas · Maputo e Matola</h1>
        <p className="mt-4">Alitas, burgers, burritos e combos. Entrega e levantamento na loja.</p>
        {recovered && <div role="status" className="mt-4 rounded-xl border border-white/20 p-4" data-testid="experience-recovery"><p>A experiência interactiva não carregou. O menu e os contactos continuam disponíveis.</p><button type="button" onClick={() => window.location.reload()} className="mt-3 text-alitas-yellow underline">Recarregar experiência</button></div>}
        <a className="mt-6 inline-block text-alitas-yellow underline" href="#menu-inicial">Ver menu</a>
        <section id="menu-inicial" className="mt-8">
          <h2 className="font-display text-3xl font-bold">Menu</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {MENU.map((p) => <li key={p.id} className="rounded-xl border border-white/20 p-4"><h3 className="font-bold">{p.name}</h3><p>{p.desc}</p><p className="mt-2 text-alitas-yellow">{p.price == null ? "Preço a confirmar" : p.price + " MT"}</p></li>)}
          </ul>
        </section>
        <section className="mt-8">
          <h2 className="font-display text-3xl font-bold">Lojas e encomendas</h2>
          <ul className="mt-4 space-y-4">{STORES.map((store) => <li key={store.id}><strong>{store.name}</strong><p>{store.hoursLabel}</p><a className="text-alitas-yellow underline" href={"https://wa.me/" + store.whatsapp.replace(/\D/g, "")}>Pedir no WhatsApp</a></li>)}</ul>
        </section>
        <footer className="mt-8 border-t border-white/20 pt-5 text-sm text-zinc-300" data-testid="footer-oryon-credit">Idealizado e desenvolvido pela <strong className="text-alitas-yellow">Oryon Mozambique™</strong></footer>
      </div>
    </main>
  );
}

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: "Alitas MZ",
      url: "https://alitas-mz.vercel.app/",
      logo: `https://alitas-mz.vercel.app${BRAND_MEDIA.logo}`,
      sameAs: ["https://www.instagram.com/alitasmz/", "https://www.facebook.com/AlitasMoz/"],
    },
    {
      "@type": "ItemList",
      name: "Menu Alitas",
      itemListElement: MENU.map((product, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "MenuItem",
          name: product.name,
          description: product.desc,
          image: "https://alitas-mz.vercel.app" + product.img,
          ...(product.price == null ? {} : { offers: { "@type": "Offer", price: product.price, priceCurrency: "MZN" } }),
        },
      })),
    },
  ],
};

class ExperienceBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { document.documentElement.style.removeProperty("overflow"); }
  render() { return this.state.failed ? <Splash recovered /> : this.props.children; }
}

function Index() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <ClientOnly fallback={<Splash />}>
        <ExperienceBoundary><Suspense fallback={<Splash />}>
          <AlitasApp />
        </Suspense></ExperienceBoundary>
      </ClientOnly>
    </>
  );
}
