import { useEffect, useRef } from "react";
import { motion, useInView, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from "framer-motion";
import { StarIcon } from "@/components/icons";

const WORDS = ["Las Mejores Alitas Picantes", "Delivery ON", "Maputo · Matola", "Certificado Halal", "Txonado$"];
const wrap = (min, max, v) => {
  const r = max - min;
  return ((((v - min) % r) + r) % r) + min;
};

function Band({ speed, className, textClass, starClass, testid, paused }) {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const inView = useInView(ref, { margin: "160px 0px" });
  const base = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const factor = useTransform(velocity, [0, 1000], [0, 3], { clamp: false });
  const dir = useRef(1);
  const x = useTransform(base, (v) => `${wrap(-25, 0, v)}%`);

  useEffect(() => {
    if (reduce || !inView || paused) return;
    let raf=0, last=0;
    const tick = time => {
      if (document.hidden) return;
      const delta=last ? Math.min(50,time-last) : 0;
      last=time;
      const f=Math.max(-6,Math.min(6,factor.get()));
      if (f<0) dir.current=-1;
      else if(f>0) dir.current=1;
      base.set(wrap(-25,0,base.get()+dir.current*speed*(delta/1000)*(1+Math.abs(f))));
      raf=requestAnimationFrame(tick);
    };
    const sync=()=>{cancelAnimationFrame(raf);last=0;if(!document.hidden)raf=requestAnimationFrame(tick);};
    document.addEventListener("visibilitychange",sync);sync();
    return()=>{cancelAnimationFrame(raf);document.removeEventListener("visibilitychange",sync);};
  },[reduce,inView,paused,base,factor]);

  const row = (k) => (
    <span key={k} className="flex shrink-0 items-center" aria-hidden={k > 0 ? "true" : undefined}>
      {WORDS.map((w) => (
        <span key={w} className="flex items-center">
          <span className={textClass}>{w}</span>
          <StarIcon className={`mx-6 h-7 w-7 shrink-0 sm:mx-10 sm:h-10 sm:w-10 ${starClass}`} />
        </span>
      ))}
    </span>
  );

  return (
    <div ref={ref} data-testid={testid} className={`overflow-hidden ${className}`}>
      <motion.div className="flex w-max whitespace-nowrap" style={{ x }}>
        {[0, 1, 2, 3].map(row)}
      </motion.div>
    </div>
  );
}

export default function Marquee({ paused = false }) {
  return (
    <section aria-label="Las Mejores Alitas Picantes · Delivery ON · Maputo e Matola · Certificado Halal" className="relative z-10 overflow-hidden py-12">
      <Band
        paused={paused}
        speed={-1.3}
        testid="marquee-band-yellow"
        className="-mx-4 -rotate-2 border-y-4 border-asphalt bg-alitas-yellow py-4 sm:py-5"
        textClass="font-display text-5xl font-black uppercase italic text-asphalt sm:text-7xl"
        starClass="text-alitas-red"
      />
      <Band
        paused={paused}
        speed={1}
        testid="marquee-band-dark"
        className="-mx-4 -mt-2 rotate-[1.5deg] border-y border-white/10 bg-asphalt-2 py-3"
        textClass="font-display text-4xl font-black uppercase italic text-zinc-200 sm:text-6xl"
        starClass="text-alitas-yellow"
      />
    </section>
  );
}
