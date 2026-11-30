import { motion } from "framer-motion";
import { STAR_POINTS } from "@/components/icons";

const BANDS = [
  { fill: "#E6261F" },
  { fill: "#0D0C0C", stroke: "#FFD400" },
  { fill: "#FFD400" },
  { fill: "#0D0C0C", stroke: "#FFD400" },
  { fill: "#E6261F" },
];
const spring = { type: "spring", stiffness: 140, damping: 15 };

export function Wing({ side, lit }) {
  const toCenter = side === "left" ? 120 : -120;
  return (
    <motion.svg
      viewBox="0 0 300 250"
      aria-hidden="true"
      className="w-[15vw] max-w-[240px] shrink-0 overflow-visible"
      style={{ scaleX: side === "right" ? -1 : 1 }}
      initial={false}
      animate={lit ? { opacity: 1, x: 0, rotateY: 0 } : { opacity: 0, x: toCenter, rotateY: 85 }}
      transition={{ ...spring, delay: 0.12 }}
    >
      <motion.path d="M300 8 H2 L46 54" stroke="#E6261F" strokeWidth="6" fill="none" initial={false} animate={{ pathLength: lit ? 1 : 0 }} transition={{ duration: 0.55, delay: 0.2 }} />
      {BANDS.map((b, i) => {
        const y = 24 + i * 30;
        const xo = 8 + i * 44;
        return (
          <motion.polygon
            key={i}
            points={`300,${y} ${xo},${y} ${xo + 26},${y + 22} 300,${y + 22}`}
            fill={b.fill}
            stroke={b.stroke || "none"}
            strokeWidth="2"
            initial={false}
            animate={lit ? { opacity: 1, x: 0 } : { opacity: 0, x: 90 }}
            transition={{ ...spring, delay: 0.22 + i * 0.07 }}
          />
        );
      })}
      <motion.g initial={false} animate={lit ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.2 }} transition={{ ...spring, delay: 0.55 }} style={{ originX: "150px", originY: "200px" }}>
        <polygon points="168,176 112,212 140,212 92,248 196,196 164,196 206,176" fill="#E6261F" stroke="#0D0C0C" strokeWidth="3" />
        <polygon points="96,170 52,198 72,198 36,226 116,186 92,186 124,170" fill="#0D0C0C" stroke="#FFD400" strokeWidth="2.5" />
      </motion.g>
    </motion.svg>
  );
}

export function IgnTitle({ lit }) {
  return (
    <motion.div
      className="ign-title-wrap relative -mx-[0.5vw] font-display text-[23vw] font-black leading-[0.8] sm:text-[19vw] lg:text-[13.5rem]"
      initial={false}
      animate={lit ? { scale: [1, 1.16, 1] } : { scale: 1 }}
      transition={{ duration: 0.7, times: [0, 0.3, 1], ease: "easeOut" }}
    >
      <span className="outline-chrome block">ALITAS</span>
      <span aria-hidden="true" className="ign-fill chrome absolute inset-0 block">
        ALITAS
      </span>
    </motion.div>
  );
}

export function Tagline({ lit, top = false }) {
  if (top) {
    return (
      <motion.p
        className="font-display text-[5.5vw] font-extrabold text-alitas-yellow sm:text-4xl"
        initial={false}
        animate={lit ? { opacity: 1, letterSpacing: "0.5em" } : { opacity: 0.65, letterSpacing: "0.32em" }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      >
        LAS MEJORES
      </motion.p>
    );
  }
  return (
    <div className="mt-2 flex items-center gap-3 sm:mt-3">
      <motion.span className="h-[3px] w-10 bg-alitas-red sm:w-20" style={{ originX: 1 }} initial={false} animate={{ scaleX: lit ? 1 : 0.2 }} transition={{ duration: 0.6, delay: 0.3 }} />
      <motion.p className="font-display text-[6.5vw] font-black italic tracking-[0.12em] text-alitas-red sm:text-5xl" initial={false} animate={lit ? { opacity: 1, y: 0 } : { opacity: 0.5, y: 0 }}>
        PICANTES
      </motion.p>
      <motion.span className="h-[3px] w-10 bg-alitas-red sm:w-20" style={{ originX: 0 }} initial={false} animate={{ scaleX: lit ? 1 : 0.2 }} transition={{ duration: 0.6, delay: 0.3 }} />
    </div>
  );
}

const STAR_SIZES = [0.72, 0.86, 1.1, 0.86, 0.72];
const STAR_DROP = [0, 10, 16, 10, 0];

export function StarsRow({ lit }) {
  return (
    <div className="mt-3 flex items-start gap-2 sm:gap-4" aria-hidden="true">
      {STAR_SIZES.map((s, i) => (
        <motion.svg
          key={i}
          viewBox="0 0 24 24"
          style={{ width: `calc(${s} * clamp(26px, 5vw, 58px))`, marginTop: STAR_DROP[i] }}
          initial={false}
          animate={lit ? { scale: 1, rotate: 0, opacity: 1 } : { scale: 0, rotate: -180, opacity: 0 }}
          transition={{ delay: lit ? 0.6 + i * 0.09 : 0, type: "spring", stiffness: 260, damping: 13 }}
        >
          <polygon points={STAR_POINTS} fill="#E6261F" stroke="#0D0C0C" strokeWidth="1.4" />
          <polygon points={STAR_POINTS} fill="#FFD400" transform="translate(7.2 7.6) scale(0.4)" />
        </motion.svg>
      ))}
    </div>
  );
}
