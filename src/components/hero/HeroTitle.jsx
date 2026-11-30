import { motion } from "framer-motion";

const ease = [0.16, 1, 0.3, 1];

function Line({ children, delay, ready, className = "" }) {
  return (
    <span className="-mb-[0.1em] block overflow-hidden pb-[0.1em]">
      <motion.span
        className={`block ${className}`}
        initial={{ y: "110%", rotate: 3 }}
        animate={ready ? { y: "0%", rotate: 0 } : { y: "110%", rotate: 3 }}
        transition={{ duration: 1.05, ease, delay: ready ? delay : 0 }}
      >
        {children}
      </motion.span>
    </span>
  );
}

export function HeroTitle({ ready }) {
  return (
    <h1 className="font-display font-black uppercase italic leading-[0.84]" aria-label="Las Mejores Alitas Picantes" data-testid="hero-title">
      <Line ready={ready} delay={0.05} className="text-[clamp(2.4rem,9vw,4.8rem)] tracking-[0.04em] text-alitas-yellow">
        Las Mejores
      </Line>
      <Line ready={ready} delay={0.16} className="chrome-shine depth-red pr-[0.05em] text-[clamp(6rem,30vw,14rem)] not-italic tracking-[-0.01em] lg:text-[min(16vw,15rem)]">
        Alitas
      </Line>
      <Line ready={ready} delay={0.28} className="text-[clamp(3rem,13vw,7rem)] text-alitas-red">
        Picantes
      </Line>
    </h1>
  );
}
