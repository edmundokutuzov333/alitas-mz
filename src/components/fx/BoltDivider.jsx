import { motion } from "framer-motion";

export function BoltDivider({ className = "" }) {
  return (
    <div aria-hidden="true" className={`relative mx-auto max-w-[1440px] px-5 sm:px-8 ${className}`}>
      <svg viewBox="0 0 1200 40" preserveAspectRatio="none" className="h-8 w-full overflow-visible">
        <motion.polyline
          points="0,20 520,20 556,3 588,37 618,8 646,30 676,20 1200,20"
          fill="none"
          stroke="#FFD400"
          strokeWidth="3"
          strokeLinejoin="miter"
          style={{ filter: "drop-shadow(0 0 8px rgba(255,212,0,.7))" }}
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 1.3, ease: "easeInOut" }}
        />
      </svg>
    </div>
  );
}
