import { useCallback, useEffect, useState } from "react";
import Lenis from "lenis";
import { MotionConfig, useReducedMotion } from "framer-motion";
import "lenis/dist/lenis.css";
import { Toaster } from "@/components/ui/sonner";
import { SoundProvider } from "@/context/SoundContext";
import { CartProvider, useCart } from "@/context/CartContext";
import { scroller } from "@/lib/scroll";
import Ignition from "@/components/intro/Ignition";
import Nav from "@/components/layout/Nav";
import MobileDock from "@/components/layout/MobileDock";
import Footer from "@/components/layout/Footer";
import Hero from "@/components/hero/Hero";
import Marquee from "@/components/sections/Marquee";
import Combos from "@/components/combos/Combos";
import Menu from "@/components/menu/Menu";
import Stores from "@/components/stores/Stores";
import Delivery from "@/components/delivery/Delivery";
import Halal from "@/components/sections/Halal";
import SocialWall from "@/components/sections/SocialWall";
import CartDrawer from "@/components/cart/CartDrawer";
import FlyLayer from "@/components/cart/FlyLayer";
import { BoltDivider } from "@/components/fx/BoltDivider";
import { CursorGlow, EmberField, Reveal, ScrollProgress } from "@/components/fx/Ambient";

const SEEN_KEY = "alitas_ignited";
const hasSeenIntro = () => {
  try {
    return sessionStorage.getItem(SEEN_KEY) === "1";
  } catch {
    return false;
  }
};
const markIntroSeen = () => {
  try {
    sessionStorage.setItem(SEEN_KEY, "1");
  } catch {
    /* private mode: replay full intro next time */
  }
};

function useSmoothScroll(paused) {
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return undefined;
    const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
    scroller.lenis = lenis;
    let id = requestAnimationFrame(function raf(t) {
      lenis.raf(t);
      id = requestAnimationFrame(raf);
    });
    return () => {
      cancelAnimationFrame(id);
      lenis.destroy();
      scroller.lenis = null;
    };
  }, [reduce]);

  useEffect(() => {
    const root = document.documentElement;
    if (paused) {
      scroller.lenis?.stop();
      root.style.overflow = "hidden";
    } else {
      scroller.lenis?.start();
      root.style.overflow = "";
    }
    return () => { root.style.overflow = ""; };
  }, [paused, reduce]);
}

function Site() {
  const { open: cartOpen } = useCart();
  const [intro, setIntro] = useState(() => ({ open: true, short: hasSeenIntro(), key: 0 }));
  const [ready, setReady] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useSmoothScroll(intro.open || cartOpen || menuOpen);

  const finishIntro = useCallback(() => {
    markIntroSeen();
    setIntro((s) => ({ ...s, open: false }));
    setReady(true);
  }, []);

  const replayIntro = useCallback(() => {
    setMenuOpen(false);
    window.scrollTo(0, 0);
    scroller.lenis?.scrollTo(0, { immediate: true, force: true });
    setReady(false);
    setIntro((s) => ({ open: true, short: false, key: s.key + 1 }));
  }, []);

  return (
    <div className="App">
      {intro.open && <Ignition key={intro.key} short={intro.short} onDone={finishIntro} />}
      {!intro.open && !cartOpen && !menuOpen && <a className="alitas-skip-link" href="#main-content" onClick={(event) => { event.preventDefault(); document.getElementById("main-content")?.focus({ preventScroll: true }); scroller.lenis?.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }}>Ir para o conteúdo</a>}
      <div className="grain" aria-hidden="true" />
      <ScrollProgress />
      {!intro.open && !cartOpen && !menuOpen && <EmberField />}
      <CursorGlow />
      <Nav menuOpen={menuOpen} setMenuOpen={setMenuOpen} blocked={intro.open || cartOpen} />
      <main id="main-content" tabIndex={-1} inert={intro.open || cartOpen || menuOpen ? true : undefined} aria-hidden={intro.open || cartOpen || menuOpen ? true : undefined}>
        <Hero ready={ready} />
        <Marquee />
        <Combos />
        <Reveal><Menu /></Reveal>
        <BoltDivider />
        <Reveal><Stores /></Reveal>
        <Reveal><Delivery /></Reveal>
        <Reveal><Halal /></Reveal>
        <Reveal><SocialWall /></Reveal>
      </main>
      <div inert={intro.open || cartOpen || menuOpen ? true : undefined}><Reveal><Footer onReplay={replayIntro} /></Reveal></div>
      <CartDrawer />
      <FlyLayer />
      <div inert={intro.open || cartOpen || menuOpen ? true : undefined}><MobileDock /></div>
      <Toaster theme="dark" position="top-center" />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <SoundProvider>
        <CartProvider>
          <Site />
        </CartProvider>
      </SoundProvider>
    </MotionConfig>
  );
}
