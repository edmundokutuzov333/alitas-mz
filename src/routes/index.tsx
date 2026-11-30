import { lazy, Suspense } from "react";
import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import capturedCSS from "../styles/site.css?raw";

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
    ],
  }),
  staticData: { importedDocument: { html: { lang: "pt" }, body: {} } },
  component: Index,
});

function Splash() {
  return (
    <div className="fixed inset-0 grid place-items-center bg-asphalt" aria-label="A acender o Alitas">
      <img src="/assets/logo.png" alt="Alitas — Las Mejores Alitas Picantes" className="w-[min(70vw,520px)] animate-pulse" />
    </div>
  );
}

function Index() {
  return (
    <>
      <style>{capturedCSS}</style>
      <ClientOnly fallback={<Splash />}>
        <Suspense fallback={<Splash />}>
          <AlitasApp />
        </Suspense>
      </ClientOnly>
    </>
  );
}
