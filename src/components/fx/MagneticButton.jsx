import { useMemo, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useReducedMotion } from "framer-motion";
import * as sfx from "@/lib/sfx";

function SparkBurst({ x, y, onDone }) {
  const parts = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2 + Math.random() * 0.4;
        const d = 28 + Math.random() * 34;
        return { a, dx: Math.cos(a) * d, dy: Math.sin(a) * d, c: i % 3 === 0 ? "#E6261F" : "#FFD400" };
      }),
    [],
  );
  return (
    <span className="pointer-events-none absolute z-10" style={{ left: x, top: y }} aria-hidden="true">
      {parts.map((p, i) => (
        <motion.span
          key={i}
          className="absolute h-[3px] w-3 rounded-full"
          style={{ background: p.c, rotate: `${(p.a * 180) / Math.PI}deg` }}
          initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
          animate={{ x: p.dx, y: p.dy, opacity: 0, scale: 0.3 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          onAnimationComplete={i === 0 ? onDone : undefined}
        />
      ))}
    </span>
  );
}

export function MagneticButton({ children, className = "", onClick, href, testid, strength = 0.3, ...rest }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 15, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 220, damping: 15, mass: 0.4 });
  const [bursts, setBursts] = useState([]);

  const move = (e) => {
    if (reduce || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - r.left - r.width / 2) * strength);
    y.set((e.clientY - r.top - r.height / 2) * strength);
  };
  const leave = () => {
    x.set(0);
    y.set(0);
  };
  const click = (e) => {
    const r = ref.current?.getBoundingClientRect();
    if (r && !reduce) {
      const id = `${performance.now()}`;
      setBursts((b) => [...b.slice(-3), { id, x: e.clientX - r.left || r.width / 2, y: e.clientY - r.top || r.height / 2 }]);
    }
    sfx.spark();
    onClick?.(e);
  };

  const Comp = href ? motion.a : motion.button;
  const extra = href ? { href } : { type: "button" };
  return (
    <Comp
      ref={ref}
      data-testid={testid}
      onPointerMove={move}
      onPointerLeave={leave}
      onClick={click}
      style={{ x: sx, y: sy }}
      whileTap={{ scale: 0.95 }}
      className={className}
      {...extra}
      {...rest}
    >
      {children}
      {bursts.map((b) => (
        <SparkBurst key={b.id} x={b.x} y={b.y} onDone={() => setBursts((arr) => arr.filter((a) => a.id !== b.id))} />
      ))}
    </Comp>
  );
}
