import { motion } from "framer-motion";
import { BoltIcon } from "@/components/icons";

const ease = [0.16, 1, 0.3, 1];

function WipeLine({ children, delay, className }) {
  return (
    <motion.span className="relative block w-fit max-w-full" initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.15 }}>
      <motion.span
        className={`block pr-[0.06em] ${className}`}
        variants={{
          hidden: { opacity: 0, x: -24, skewX: -10 },
          show: { opacity: 1, x: 0, skewX: 0, transition: { delay: delay + 0.28, duration: 0.6, ease } },
        }}
      >
        {children}
      </motion.span>
      <motion.span
        aria-hidden="true"
        className="absolute inset-y-[10%] left-0 right-0 bg-alitas-red"
        style={{ originX: 0 }}
        variants={{
          hidden: { scaleX: 0 },
          show: { scaleX: [0, 1, 1, 0], originX: [0, 0, 1, 1], transition: { delay, duration: 0.95, times: [0, 0.4, 0.5, 1], ease: "easeInOut" } },
        }}
      />
    </motion.span>
  );
}

export function SectionHeading({ eyebrow, title, accent = 1, className = "", dark = false, testid }) {
  return (
    <div className={className} data-testid={testid}>
      <motion.p
        initial={{ opacity: 0, x: -16 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.6, ease }}
        className={`flex items-center gap-3 font-mono text-xs tracking-[0.3em] ${dark ? "text-asphalt" : "text-alitas-yellow"}`}
      >
        <BoltIcon className="h-4 w-3 text-alitas-red" />
        {eyebrow}
      </motion.p>
      <h2 className="mt-4 font-display text-[clamp(3.2rem,12vw,8.5rem)] font-black uppercase italic leading-[0.84]">
        {title.map((line, i) => (
          <WipeLine key={line} delay={i * 0.12} className={i === accent ? "text-alitas-yellow" : dark ? "text-asphalt" : "chrome"}>
            {line}
          </WipeLine>
        ))}
      </h2>
    </div>
  );
}
