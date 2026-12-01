import { BRAND_MEDIA, imageProps } from "@/lib/media";
import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowRight, Instagram } from "lucide-react";
import { BoltIcon } from "@/components/icons";
import { SectionHeading } from "@/components/fx/SectionHeading";
import { scrollToId } from "@/lib/scroll";

const STEPS = [
  { n: "01", t: "Escolhe", d: "Combos, burgers, alitas, burritos — e o teu nível de picante." },
  { n: "02", t: "Monta o pedido", d: "Adiciona ao carrinho, escolhe a loja e se é entrega ou levantamento." },
  { n: "03", t: "Envia no WhatsApp", d: "A mensagem sai pronta para a loja. Tu só carregas em enviar." },
  { n: "04", t: "Fogo à porta", d: "A loja confirma preço, tempo e entrega. Delivery ON." },
];

function BagFace({ w, h, left = 0, top = 0, transform, children, className = "" }) {
  return (
    <div className={`bag-face ${className}`} style={{ width: w, height: h, left, top, transform }}>
      {children}
    </div>
  );
}

function FrontFace() {
  return (
    <div className="relative h-full w-full bg-alitas-yellow">
      <div className="absolute inset-x-0 top-0 h-5 bg-[#EDC400]" style={{ backgroundImage: "repeating-linear-gradient(90deg, rgba(0,0,0,.12) 0 2px, transparent 2px 10px)" }} />
      <div className="halftone-ink absolute inset-0 opacity-30" />
      <img className="absolute left-[10%] top-12 w-[80%]" alt="" draggable="false" {...imageProps(BRAND_MEDIA.logo, "192px", 320)} loading="lazy" decoding="async" />
      <div className="absolute inset-x-0 top-[150px] flex items-center justify-center gap-2 text-alitas-red">
        <Instagram className="h-5 w-5" />
        <span className="font-display text-xl font-black italic">ALITASMZ</span>
      </div>
      <div className="absolute inset-x-8 top-[184px] bg-alitas-red py-1 text-center font-display text-xl font-black italic text-white">DELIVERY ON</div>
      <svg className="absolute inset-x-0 bottom-0 h-20 w-full" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 60 L0 30 Q12 5 22 30 Q30 0 42 28 Q52 2 62 30 Q72 6 80 30 Q90 8 100 28 L100 60 Z" fill="#E6261F" />
        <path d="M0 60 L0 42 Q14 22 26 42 Q38 20 50 42 Q62 22 74 42 Q86 24 100 40 L100 60 Z" fill="#FF7A1A" />
      </svg>
    </div>
  );
}

function Bag({ rotateY, rotateX }) {
  return (
    <div className="float-y" style={{ perspective: 1400 }}>
      <motion.div className="relative" style={{ width: 240, height: 300, transformStyle: "preserve-3d", rotateY, rotateX }}>
        <BagFace w={240} h={300} transform="translateZ(60px)">
          <FrontFace />
        </BagFace>
        <BagFace w={240} h={300} transform="rotateY(180deg) translateZ(60px)">
          <FrontFace />
        </BagFace>
        {[90, -90].map((r) => (
          <BagFace key={r} w={120} h={300} left={60} transform={`rotateY(${r}deg) translateZ(120px)`}>
            <div className="relative h-full w-full bg-alitas-red">
              <span className="absolute left-1/2 top-[42%] -translate-x-1/2 -translate-y-1/2 -rotate-90 whitespace-nowrap font-display text-4xl font-black italic text-alitas-cream">LAS MEJORES</span>
            </div>
          </BagFace>
        ))}
        <BagFace w={240} h={120} top={90} transform="rotateX(90deg) translateZ(150px)" className="bg-[#E3BC00]" />
        <BagFace w={240} h={120} top={90} transform="rotateX(-90deg) translateZ(150px)" className="bg-[#9E1018]" />
      </motion.div>
    </div>
  );
}

export default function Delivery() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const p = useSpring(scrollYProgress, { stiffness: 80, damping: 22 });
  const rotateY = useTransform(p, [0, 1], [-70, 290]);
  const rotateX = useTransform(p, [0, 0.5, 1], [-18, -6, -14]);
  const glow = useTransform(p, [0.2, 0.5, 0.8], [0.2, 0.75, 0.25]);
  const [active, setActive] = useState(0);
  const previous = useRef(0);
  useMotionValueEvent(p, "change", (v) => {const next=Math.max(0,Math.min(STEPS.length-1,Math.floor((v-0.2)*STEPS.length*1.7)));if(next!==previous.current){previous.current=next;setActive(next);}});

  return (
    <section ref={ref} className="relative overflow-hidden py-24 sm:py-32" id="delivery">
      <div className="halftone pointer-events-none absolute inset-0 opacity-30" aria-hidden="true" />
      <div className="relative mx-auto grid w-full max-w-[1440px] items-center gap-10 px-5 sm:px-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="relative mx-auto grid h-[420px] w-full place-items-center sm:h-[520px]">
            <motion.div className="absolute h-72 w-72 rounded-full bg-alitas-red/40 blur-[90px]" style={{ opacity: glow }} aria-hidden="true" />
            <div className="absolute bottom-8 h-10 w-60 rounded-[50%] bg-black/80 blur-2xl" aria-hidden="true" />
            <div className="scale-[0.82] sm:scale-100">
              <Bag rotateY={rotateY} rotateX={rotateX} />
            </div>
          </div>
        </div>
        <div className="lg:col-span-7">
          <SectionHeading eyebrow="COMO PEDIR" title={["Delivery", "ON"]} accent={1} testid="delivery-heading" />
          <ol className="mt-8 grid gap-3 sm:grid-cols-2">
            {STEPS.map((s, i) => {
              const on = i <= active;
              return (
                <motion.li
                  key={s.n}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ delay: i * 0.08, duration: 0.5 }}
                  className={`relative flex gap-5 rounded-2xl border p-5 transition-colors duration-500 ${on ? "border-alitas-yellow bg-alitas-yellow/10" : "border-white/10 bg-white/[0.03]"}`}
                  data-testid={`delivery-step-${s.n}`}
                >
                  <span className={`font-display text-5xl font-black italic leading-none transition-colors duration-500 ${on ? "text-alitas-yellow" : "text-white/20"}`}>{s.n}</span>
                  <div>
                    <h3 className="font-display text-3xl font-black uppercase italic leading-none">{s.t}</h3>
                    <p className="mt-2 text-sm text-zinc-300">{s.d}</p>
                  </div>
                  {i === active && <motion.span layoutId="delivery-bolt" className="absolute -right-2 -top-3"><BoltIcon className="h-8 w-5 text-alitas-red drop-shadow-[0_0_10px_rgba(230,38,31,.8)]" /></motion.span>}
                </motion.li>
              );
            })}
          </ol>
          <button type="button" onClick={() => scrollToId("menu")} className="btn-fire mt-10" data-testid="delivery-start-order">
            Começar o pedido <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </section>
  );
}
