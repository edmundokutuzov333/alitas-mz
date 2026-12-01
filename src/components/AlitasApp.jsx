import { memo, useCallback, useEffect, useRef, useState } from "react";
import { MotionConfig, useReducedMotion } from "framer-motion";
import "lenis/dist/lenis.css";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import { SoundProvider } from "@/context/SoundContext";
import { CartProvider, useCartActive } from "@/context/CartContext";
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

function useSmoothScroll(paused, ready) {
  const reduce = useReducedMotion();
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const syncRef = useRef(null);
  useEffect(() => {
    // Desktop-only lazy import. No Lenis payload or RAF loop on touch devices.
    if (!ready || reduce || window.matchMedia("(pointer: coarse)").matches) return;
    let disposed = false, lenis, id = 0;
    const cancel = () => { if (id) cancelAnimationFrame(id); id = 0; };
    const tick = (time) => {
      id = 0;
      if (disposed || pausedRef.current || document.hidden) return;
      lenis.raf(time);
      id = requestAnimationFrame(tick);
    };
    const sync = () => {
      if (!lenis) return;
      if (pausedRef.current || document.hidden) { lenis.stop(); cancel(); }
      else { lenis.start(); if (!id) id = requestAnimationFrame(tick); }
    };
    syncRef.current = sync;
    document.addEventListener("visibilitychange", sync);
    import("lenis").then(({ default: Lenis }) => {
      if (disposed) return;
      lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
      scroller.lenis = lenis;
      sync();
    }).catch(() => { /* Native scrolling remains available. */ });
    return () => {
      disposed = true; cancel();
      document.removeEventListener("visibilitychange", sync);
      lenis?.destroy();
      if (scroller.lenis === lenis) scroller.lenis = null;
      if (syncRef.current === sync) syncRef.current = null;
    };
  }, [reduce, ready]);

  useEffect(() => {
    const root = document.documentElement;
    if (paused) {
      scroller.lenis?.stop();
      root.style.overflow = "hidden";
    } else {
      scroller.lenis?.start();
      root.style.overflow = "";
    }
    syncRef.current?.();
    return () => { root.style.overflow = ""; };
  }, [paused, reduce]);
}

const StaticMenu = memo(Menu);
const StaticMarquee = memo(Marquee);
const StaticStores = memo(Stores);
const StaticDelivery = memo(Delivery);
const StaticHalal = memo(Halal);
const StaticSocial = memo(SocialWall);
const StaticFooter = memo(Footer);

function Site() {
  const cartActive = useCartActive();
  const [intro, setIntro] = useState(() => ({ open: true, short: hasSeenIntro(), key: 0 }));
  const [ready, setReady] = useState(false);
  const [menuOpen, setMenuOpenState] = useState(false);
  const [menuActive, setMenuActive] = useState(false);
  const menuOpenRef = useRef(false);
  const setMenuOpen = useCallback(next => {
    menuOpenRef.current = next;
    if (next) setMenuActive(true);
    setMenuOpenState(next);
  }, []);
  const finishMenuClose = useCallback(() => {
    if (!menuOpenRef.current) setMenuActive(false);
  }, []);

  const overlayActive = intro.open || cartActive || menuActive;
  useSmoothScroll(overlayActive, ready);
  useEffect(() => {
    const root = document.querySelector(".App");
    if (!root || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) entry.target.toggleAttribute("data-motion-offscreen", !entry.isIntersecting);
    }, {rootMargin:"160px 0px"});
    const sections = root.querySelectorAll("main > section, main > div > section, footer");
    sections.forEach(section => observer.observe(section));
    const sync = () => root.toggleAttribute("data-document-hidden", document.hidden);
    document.addEventListener("visibilitychange", sync); sync();
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", sync); };
  }, []);
  useEffect(() => { if (overlayActive) toast.dismiss(); }, [overlayActive]);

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
  }, [setMenuOpen]);

  return (
    <div className="App" data-overlay-active={overlayActive ? "true" : undefined}>
      {intro.open && <Ignition key={intro.key} short={intro.short} onDone={finishIntro} />}
      {!overlayActive && <a className="alitas-skip-link" href="#main-content" onClick={(event) => { event.preventDefault(); document.getElementById("main-content")?.focus({ preventScroll: true }); scroller.lenis?.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }}>Ir para o conteúdo</a>}
      <div className="grain" aria-hidden="true" />
      <ScrollProgress />
      {!overlayActive && <EmberField />}
      {!overlayActive && <CursorGlow />}
      <Nav menuOpen={menuOpen} menuActive={menuActive} setMenuOpen={setMenuOpen} finishMenuClose={finishMenuClose} blocked={intro.open || cartActive} />
      <main id="main-content" tabIndex={-1} inert={overlayActive ? true : undefined} aria-hidden={overlayActive ? true : undefined}>
        <Hero ready={ready} paused={overlayActive} />
        <StaticMarquee paused={overlayActive} />
        <Combos />
        <Reveal><StaticMenu /></Reveal>
        <BoltDivider />
        <Reveal><StaticStores /></Reveal>
        <Reveal><StaticDelivery /></Reveal>
        <Reveal><StaticHalal /></Reveal>
        <Reveal><StaticSocial /></Reveal>
      </main>
      <div inert={overlayActive ? true : undefined}><Reveal><StaticFooter onReplay={replayIntro} /></Reveal></div>
      <CartDrawer />
      {!overlayActive && <FlyLayer />}
      <div inert={overlayActive ? true : undefined}><MobileDock /></div>
      <div className="alitas-notifications" inert={overlayActive ? true : undefined} aria-hidden={overlayActive ? true : undefined}>
        <Toaster theme="dark" position="top-center" visibleToasts={1} offset={{top:88}} mobileOffset={{top:76,left:12,right:12}} />
      </div>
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
