import { BRAND_MEDIA, imageProps } from "@/lib/media";
import { useCallback, useEffect, useRef, useState } from "react";
import { useDialogFocus } from "@/hooks/useDialogFocus";
import { motion, useReducedMotion } from "framer-motion";
import { SparkCanvas } from "./SparkCanvas";
import { IgnTitle, StarsRow, Tagline, Wing } from "./Emblem";
import { HoldButton, RING } from "./HoldButton";
import { Flash, FlameBurst } from "./IgnitionFx";
import { SoundToggle } from "@/components/layout/SoundToggle";
import * as sfx from "@/lib/sfx";

const FILL_RATE = 0.36;
const COOL_RATE = 0.6;
const vibrate = (pattern) => {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    /* vibration unsupported */
  }
};

function TopBar({ onSkip }) {
  return (
    <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-4 py-4 sm:px-8 sm:py-6">
      <p className="font-mono text-xs tracking-[0.25em] text-zinc-300">
        ALITAS<span className="hidden sm:inline"> · MAPUTO / MATOLA</span>
      </p>
      <div className="flex items-center gap-2">
        <SoundToggle testid="ignition-sound-toggle" />
        <button
          type="button"
          data-testid="ignition-skip-button"
          onClick={onSkip}
          className="h-11 whitespace-nowrap rounded-full border border-white/25 px-4 font-display text-lg font-extrabold italic tracking-[0.14em] text-white transition-colors hover:border-alitas-yellow hover:bg-alitas-yellow hover:text-asphalt sm:px-5"
        >
          SALTAR ›
        </button>
      </div>
    </div>
  );
}

function CalmIntro({ onSkip }) {
  const ref = useRef(null);
  useDialogFocus(true, ref, onSkip);
  return (
    <motion.div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Abertura do site Alitas" data-testid="ignition-overlay" className="fixed inset-0 z-[100] grid place-items-center bg-asphalt" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <img {...imageProps(BRAND_MEDIA.logo, "(min-width: 800px) 640px, 80vw", 640)} alt="Alitas — Las Mejores Alitas Picantes" className="w-[min(80vw,640px)]" />
      <button data-dialog-initial type="button" data-testid="ignition-skip-button" onClick={onSkip} className="absolute right-5 top-5 h-11 rounded-full border border-white/25 px-5 font-display text-lg font-bold text-white">
        SALTAR ›
      </button>
    </motion.div>
  );
}

export default function Ignition({ short, onDone }) {
  const reduce = useReducedMotion();
  const rootRef = useRef(null);
  const stageRef = useRef(null);
  const ringRef = useRef(null);
  const pctRef = useRef(null);
  const btnRef = useRef(null);
  const sparksRef = useRef(null);
  const heat = useRef(0);
  const holding = useRef(false);
  const fired = useRef(false);
  const lastStage = useRef(0);
  const [stage, setStage] = useState(0);
  const [hint, setHint] = useState(short ? "auto" : "idle");
  const [phase, setPhase] = useState("charge");

  const ignite = useCallback(() => {
    if (fired.current) return;
    fired.current = true;
    holding.current = false;
    heat.current = 1;
    if (stageRef.current) stageRef.current.style.transform = "";
    sfx.rumbleStop();
    sfx.boom();
    vibrate([70, 40, 160]);
    const r = btnRef.current?.getBoundingClientRect();
    const x = r?.width ? r.left + r.width / 2 : window.innerWidth / 2;
    const y = r?.width ? r.top + r.height / 2 : window.innerHeight / 2;
    sparksRef.current?.burst(x, y, 180, 2.2);
    setPhase("ignite");
  }, []);

  useEffect(() => {
    if (reduce) return undefined;
    let raf = 0;
    let last = performance.now();
    let previousHeat = -1;
    const loop = (t) => {
      if (document.hidden) return;
      const dt = Math.min((t - last) / 1000, 0.1);
      last = t;
      if (!fired.current) {
        if (holding.current || short) heat.current = Math.min(1, heat.current + dt * (short ? 1.1 : FILL_RATE) * (1 + heat.current * 0.8));
        else heat.current = Math.max(0, heat.current - dt * COOL_RATE);
        if (heat.current >= 1) ignite();
      }
      const h = heat.current;
      if (h !== previousHeat) {
        previousHeat = h;
        rootRef.current?.style.setProperty("--heat", h.toFixed(4));
        if (ringRef.current) ringRef.current.style.strokeDashoffset = String(RING * (1 - h));
        if (pctRef.current) pctRef.current.textContent = String(Math.round(h * 100)).padStart(3, "0");
        sfx.rumbleSet(h);
      }
      if (!fired.current && stageRef.current) {
        const a = h * h * 14;
        stageRef.current.style.transform = a > 0.2 ? `translate3d(${(Math.random() - 0.5) * a}px, ${(Math.random() - 0.5) * a}px, 0)` : "";
      }
      const idx = h < 0.34 ? 0 : h < 0.67 ? 1 : 2;
      if (idx !== lastStage.current) {
        if (idx > lastStage.current) vibrate(idx === 2 ? 45 : 20);
        lastStage.current = idx;
        setStage(idx);
      }
      raf = requestAnimationFrame(loop);
    };
    const visibility = () => { cancelAnimationFrame(raf); if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } };
    document.addEventListener("visibilitychange",visibility); visibility();
    return () => { document.removeEventListener("visibilitychange",visibility); cancelAnimationFrame(raf); };
  }, [reduce, short, ignite]);

  useEffect(() => {
    if (phase !== "ignite") return undefined;
    const t = setTimeout(() => setPhase("exit"), short ? 1500 : 2300);
    return () => clearTimeout(t);
  }, [phase, short]);

  useEffect(() => {
    if (phase !== "exit") return undefined;
    const t = setTimeout(onDone, 2000);
    return () => clearTimeout(t);
  }, [phase, onDone]);

  useEffect(() => {
    if (!reduce) return undefined;
    const t = setTimeout(onDone, 1600);
    return () => clearTimeout(t);
  }, [reduce, onDone]);

  useEffect(() => {
    if (!short && !reduce) btnRef.current?.focus({ preventScroll: true });
    return () => sfx.rumbleStop();
  }, [short, reduce]);

  const press = useCallback(
    (e) => {
      if (fired.current || short) return;
      if (e.pointerId != null) e.currentTarget.setPointerCapture?.(e.pointerId);
      holding.current = true;
      setHint("holding");
      sfx.rumbleStart();
      vibrate(12);
    },
    [short],
  );

  const release = useCallback(() => {
    if (!holding.current) return;
    holding.current = false;
    if (fired.current) return;
    sfx.rumbleStop();
    setHint(heat.current > 0.04 ? "cooling" : "idle");
  }, []);

  useEffect(() => {
    const visibility = () => { if (document.hidden) release(); };
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("blur", release);
    return () => { document.removeEventListener("visibilitychange", visibility); window.removeEventListener("blur", release); };
  }, [release]);

  const skip = useCallback(() => {
    sfx.rumbleStop();
    onDone();
  }, [onDone]);

  useDialogFocus(!reduce, rootRef, skip);
  if (reduce) return <CalmIntro onSkip={skip} />;

  const lit = phase !== "charge";
  return (
    <motion.div
      ref={rootRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="Abertura do site Alitas"
      data-testid="ignition-overlay"
      className="ignition fixed inset-0 z-[100] select-none overflow-hidden bg-asphalt text-white"
      initial={{ opacity: 1 }}
      animate={{ opacity: phase === "exit" ? 0 : 1 }}
      transition={{ duration: 0.55, delay: phase === "exit" ? 1.4 : 0 }}
    >
      <div className="asphalt-tex absolute inset-0" aria-hidden="true" />
      <div className="ign-glow absolute inset-0" aria-hidden="true" />
      <SparkCanvas ref={sparksRef} heatRef={heat} originRef={btnRef} />
      <TopBar onSkip={skip} />

      <div ref={stageRef} className="relative z-10 flex h-full flex-col items-center justify-center px-3 pb-8 pt-16">
        <div className="relative flex flex-col items-center">
          {/* Keep the original wing/title/star assembly, timing and spring effects.
              Resolve the completed emblem to the supplied artwork, with no change to the ignition lifecycle. */}
          <motion.div className="flex flex-col items-center" aria-hidden={lit ? true : undefined} initial={false} animate={{opacity:lit ? 0 : 1}} transition={{delay:lit ? 1.05 : 0,duration:0.3}}>
            <Tagline lit={lit} top />
            <div className="flex items-center justify-center" style={{ perspective: 1000 }}>
              <Wing side="left" lit={lit} />
              <IgnTitle lit={lit} />
              <Wing side="right" lit={lit} />
            </div>
            <Tagline lit={lit} />
            <StarsRow lit={lit} />
          </motion.div>
          <motion.div className="pointer-events-none absolute inset-0 grid place-items-center" initial={false} animate={{opacity:lit ? 1 : 0}} transition={{delay:lit ? 1.05 : 0,duration:0.3}} aria-hidden={!lit}>
            <img {...imageProps(BRAND_MEDIA.logo,"(min-width: 800px) 640px, 80vw",640)} data-testid="ignition-brand-logo" alt="Alitas — Las Mejores Alitas Picantes" className="h-auto w-[min(80vw,640px)] max-h-full object-contain" decoding="async" />
          </motion.div>
        </div>
        <HoldButton btnRef={btnRef} ringRef={ringRef} pctRef={pctRef} stage={stage} hint={hint} hidden={lit} onPress={press} onRelease={release} />
      </div>

      <p className="absolute inset-x-0 bottom-4 z-10 text-center font-mono text-xs tracking-[0.2em] text-zinc-400 [@media(max-height:820px)]:hidden">★ CERTIFICADO HALAL ★ DELIVERY ON ★</p>
      {lit && <Flash />}
      {phase === "exit" && <FlameBurst />}
    </motion.div>
  );
}
