import { motion, useTransform } from "framer-motion";
import { BoltIcon, ChiliIcon, StarIcon } from "@/components/icons";

const ITEMS = [
  { kind: "bolt", className: "left-[53%] top-[46%] hidden h-16 w-11 text-alitas-yellow lg:block", depth: 40, delay: 0 },
  { kind: "chili", className: "left-[46%] top-[11%] hidden h-14 w-14 sm:block", depth: 70, rotate: -20, delay: 1.2 },
  { kind: "star", className: "right-[5%] top-[13%] h-10 w-10 text-alitas-red", depth: 55, delay: 0.6 },
  { kind: "bolt", className: "right-[40%] top-[70%] hidden h-20 w-14 text-alitas-red lg:block", depth: 90, delay: 2 },
  { kind: "star", className: "left-[44%] bottom-[6%] hidden h-8 w-8 text-alitas-yellow lg:block", depth: 30, delay: 1.6 },
  { kind: "chili", className: "right-[2%] bottom-[34%] hidden h-16 w-16 lg:block", depth: 110, rotate: 32, delay: 0.3 },
];

function Decor({ item, sx, sy }) {
  const x = useTransform(sx, [-0.5, 0.5], [-item.depth, item.depth]);
  const y = useTransform(sy, [-0.5, 0.5], [-item.depth * 0.6, item.depth * 0.6]);
  return (
    <motion.div aria-hidden="true" style={{ x, y }} className={`pointer-events-none absolute ${item.className}`}>
      <div className="float-y h-full w-full" style={{ animationDelay: `${item.delay}s`, rotate: `${item.rotate || 0}deg` }}>
        {item.kind === "bolt" && <BoltIcon className="h-full w-full drop-shadow-[0_0_14px_rgba(255,212,0,.5)]" />}
        {item.kind === "star" && <StarIcon className="h-full w-full" />}
        {item.kind === "chili" && <ChiliIcon hot className="h-full w-full" />}
      </div>
    </motion.div>
  );
}

export function HeroDecor({ sx, sy }) {
  return ITEMS.map((item, i) => <Decor key={i} item={item} sx={sx} sy={sy} />);
}
