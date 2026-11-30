import { imageProps } from "@/lib/media";
import { motion } from "framer-motion";
import { useCartFlights } from "@/context/CartContext";

// Product thumbnails flying in an arc from the "Adicionar" button to the visible cart icon.
export default function FlyLayer() {
  const { flights, land } = useCartFlights();
  return (
    <div data-testid="cart-flight-layer" className="alitas-cart-flight pointer-events-none fixed inset-0" aria-hidden="true">
      {flights.map((f) => {
        const midX = (f.from.x + f.to.x) / 2;
        const midY = Math.min(f.from.y, f.to.y) - 140;
        return (
          <motion.div
            key={f.key}
            className="absolute left-0 top-0 h-16 w-16 overflow-hidden rounded-full border-2 border-alitas-yellow shadow-[0_0_30px_rgba(255,212,0,.8)]"
            initial={{ x: f.from.x - 32, y: f.from.y - 32, scale: 1, rotate: 0, opacity: 1 }}
            animate={{ x: [f.from.x - 32, midX - 32, f.to.x - 32], y: [f.from.y - 32, midY - 32, f.to.y - 32], scale: [1, 1.15, 0.25], rotate: [0, 200, 360], opacity: [1, 1, 0.6] }}
            transition={{ duration: 0.85, ease: [0.5, 0, 0.3, 1], times: [0, 0.45, 1] }}
            onAnimationComplete={() => land(f.key)}
          >
            <img {...imageProps(f.img, "64px", 320)} decoding="async" alt="" className="h-full w-full object-cover" />
          </motion.div>
        );
      })}
    </div>
  );
}
