import { motion } from "framer-motion";

const BOLTS = [
  "M14 0 L27 27 L18 30 L34 57 L26 59 L45 100",
  "M86 0 L73 25 L82 29 L65 54 L74 57 L56 100",
  "M50 0 L45 16 L54 20 L43 40",
];

export function Flash() {
  return (
    <>
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 bg-alitas-cream"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.95, 0, 0.45, 0] }}
        transition={{ duration: 0.65, times: [0, 0.1, 0.35, 0.45, 1] }}
      />
      <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 z-30 h-full w-full">
        {BOLTS.map((d, i) => (
          <motion.path
            key={d}
            d={d}
            fill="none"
            stroke={i === 2 ? "#E6261F" : "#FFD400"}
            strokeWidth="0.7"
            strokeLinejoin="miter"
            initial={{ pathLength: 0, opacity: 1 }}
            animate={{ pathLength: 1, opacity: [1, 1, 0] }}
            transition={{ duration: 0.6, delay: i * 0.07, times: [0, 0.6, 1] }}
            style={{ filter: "drop-shadow(0 0 1.5px #FFD400)" }}
          />
        ))}
      </svg>
    </>
  );
}

const FLAMES = Array.from({ length: 9 }, (_, i) => i);

export function FlameBurst() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-40">
      <motion.div
        className="absolute inset-0"
        style={{ background: "radial-gradient(circle at 50% 62%, #FFF4DC 0%, #FFD400 16%, #FF5722 38%, #E6261F 60%, #7a0d08 85%, #0D0C0C 100%)" }}
        initial={{ clipPath: "circle(0% at 50% 62%)" }}
        animate={{ clipPath: "circle(150% at 50% 62%)" }}
        transition={{ duration: 0.75, ease: [0.7, 0, 0.2, 1] }}
      />
      <div className="absolute inset-x-0 bottom-0 flex h-[75vh] items-end justify-center overflow-hidden">
        {FLAMES.map((i) => (
          <motion.svg
            key={i}
            viewBox="0 0 100 200"
            preserveAspectRatio="none"
            className="-mx-[2vw] h-full w-[16vw] shrink-0"
            style={{ originY: 1 }}
            initial={{ scaleY: 0, opacity: 0 }}
            animate={{ scaleY: [0, 1.2, 1.6], opacity: [0, 1, 0] }}
            transition={{ duration: 1, delay: Math.abs(i - 4) * 0.05, ease: "easeOut" }}
          >
            <path d="M50 0 C70 50 100 80 92 140 C86 180 64 200 50 200 C36 200 14 180 8 140 C0 80 30 50 50 0 Z" fill={i % 2 ? "#FF5722" : "#FFD400"} />
            <path d="M50 70 C62 100 76 120 70 160 C66 186 58 200 50 200 C42 200 34 186 30 160 C24 120 38 100 50 70 Z" fill="#FFF4DC" opacity=".8" />
          </motion.svg>
        ))}
      </div>
    </div>
  );
}
