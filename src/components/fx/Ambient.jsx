import { useEffect, useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";

// Flame-tipped reading progress bar across the top of the page.
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const x = useSpring(scrollYProgress, { stiffness: 140, damping: 26, mass: 0.3 });
  const left = useTransform(x, (v) => v * window.innerWidth);
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px]">
      <motion.div className="h-full origin-left" style={{ scaleX: x, background: "linear-gradient(90deg,#E6261F,#FF5722,#FFD400)", boxShadow: "0 0 12px #FF5722" }} />
      <motion.div className="absolute -left-2 -top-[7px] h-4 w-4 rounded-full bg-alitas-yellow blur-[5px]" style={{ x:left }} />
    </div>
  );
}

// Section entrance: rises out of the dark with a blur-to-sharp and slight scale.
export function Reveal({ children }) {
  const reduce = useReducedMotion();
  if (reduce) return children;
  return (
    <motion.div
      initial={{ opacity: 0.65 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
}

// Soft ember drift over the whole page; faster while scrolling.
export function EmberField() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return undefined;
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!ctx) return undefined;
    let W = 0;
    let H = 0;
    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      const ratio = Math.min(1, Math.sqrt(1500000 / Math.max(1, W * H)));
      const w = Math.round(W * ratio), h = Math.round(H * ratio);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);
    let boost = 0;
    let lastY = window.scrollY;
    const onScroll = () => {
      boost = Math.min(6, boost + Math.abs(window.scrollY - lastY) * 0.02);
      lastY = window.scrollY;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    const count = Math.round(Math.min(window.matchMedia("(pointer: coarse)").matches ? 28 : 60, W / 22));
    const ps = Array.from({ length: count }, () => ({ x: Math.random() * W, y: Math.random() * H, s: 0.6 + Math.random() * 1.8, v: 12 + Math.random() * 30, ph: Math.random() * 6.28 }));
    let raf = 0;
    let prev = performance.now();
    const loop = (t) => {
      if (document.hidden) return;
      if (t - prev < 30) { raf = requestAnimationFrame(loop); return; }
      const dt = Math.min(0.05, (t - prev) / 1000);
      prev = t;
      boost *= 0.94;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      for (const p of ps) {
        p.y -= p.v * (1 + boost) * dt;
        p.x += Math.sin(t / 900 + p.ph) * 0.3;
        if (p.y < -10 || p.y > H + 10) { p.y = H + 10; p.x = Math.random() * W; }
        const a = 0.25 + 0.35 * Math.abs(Math.sin(t / 400 + p.ph));
        ctx.fillStyle = `rgba(255,${150 + ((p.ph * 20) | 0)},60,${a})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.s, 0, 6.28);
        ctx.fill();
      }
      raf = requestAnimationFrame(loop);
    };
    const visibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) { prev = performance.now(); raf = requestAnimationFrame(loop); }
    };
    document.addEventListener("visibilitychange", visibility);
    visibility();
    return () => {
      document.removeEventListener("visibilitychange", visibility);
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
    };
  }, [reduce]);
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[5] h-full w-full opacity-70" />;
}

// Warm light that follows the pointer on desktop.
export function CursorGlow() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce || !window.matchMedia("(pointer: fine)").matches) return undefined;
    let raf = 0, x = 0, y = 0;
    const move = (e) => {
      x = e.clientX; y = e.clientY;
      if (!raf) raf = requestAnimationFrame(() => {
        raf = 0;
        if (ref.current) ref.current.style.transform = `translate3d(${x - 200}px, ${y - 200}px, 0)`;
      });
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => { cancelAnimationFrame(raf); window.removeEventListener("pointermove", move); };
  }, [reduce]);
  if (reduce) return null;
  return <div ref={ref} aria-hidden="true" className="alitas-cursor-glow pointer-events-none fixed left-0 top-0 z-[4] h-[400px] w-[400px] rounded-full opacity-25 mix-blend-screen transition-transform duration-200 ease-out" style={{ background: "radial-gradient(circle, rgba(255,120,30,.55), transparent 65%)" }} />;
}
