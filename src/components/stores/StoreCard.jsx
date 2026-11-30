import { motion } from "framer-motion";
import { Clock, MapPin, Navigation, Phone } from "lucide-react";
import { InstagramIcon, WhatsAppIcon } from "@/components/icons";
import { storeStatus } from "@/lib/hours";
import { telLink, waLink } from "@/lib/whatsapp";

const PILL = {
  open: "bg-alitas-yellow text-asphalt",
  closed: "bg-alitas-red text-white",
  unknown: "border border-white/20 text-zinc-300",
};

export function StatusPill({ status, testid }) {
  return (
    <span data-testid={testid} className={`inline-flex shrink-0 items-center gap-2 rounded-full px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider ${PILL[status.state]}`}>
      {status.state === "open" && <span className="h-2 w-2 animate-pulse rounded-full bg-asphalt" />}
      {status.label}
    </span>
  );
}

export function StoreCard({ store, active, onFocus, now }) {
  const status = storeStatus(store, now);
  const links = [
    { id: "call", href: telLink(store.call), label: "Ligar", Icon: Phone },
    { id: "whatsapp", href: waLink(store.whatsapp), label: "WhatsApp", Icon: WhatsAppIcon, external: true },
    { id: "instagram", href: store.instagram, label: "Instagram", Icon: InstagramIcon, external: true },
    { id: "maps", href: store.maps, label: "Google Maps", Icon: Navigation, external: true },
  ];
  return (
    <motion.article
      id={`store-${store.id}`}
      data-testid={`store-card-${store.id}`}
      onMouseEnter={onFocus}
      onFocus={onFocus}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className={`relative overflow-hidden rounded-[1.75rem] border p-6 transition-colors duration-300 sm:p-7 ${active ? "border-alitas-yellow bg-asphalt-2" : "border-white/10 bg-asphalt-2/60"}`}
    >
      {active && <span className="absolute inset-y-0 left-0 w-1.5 bg-alitas-yellow" aria-hidden="true" />}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-4xl font-black uppercase italic leading-none sm:text-5xl">{store.name}</h3>
          <p className="mt-1 text-sm text-zinc-300">{store.sub}</p>
        </div>
        <StatusPill status={status} testid={`store-status-${store.id}`} />
      </div>
      <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
        <div className="flex gap-2">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-alitas-yellow" />
          <dd className="text-zinc-200">{store.address}</dd>
        </div>
        <div className="flex gap-2">
          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-alitas-yellow" />
          <dd className="text-zinc-200">{store.hoursLabel}</dd>
        </div>
        <div className="flex gap-2">
          <Phone className="mt-0.5 h-4 w-4 shrink-0 text-alitas-yellow" />
          <dd className="text-zinc-200">{store.call}</dd>
        </div>
        <div className="flex gap-2">
          <WhatsAppIcon className="mt-0.5 h-4 w-4 shrink-0 text-alitas-yellow" />
          <dd className="text-zinc-200">{store.whatsapp}</dd>
        </div>
      </dl>
      {store.note && <p className="mt-4 inline-block -skew-x-6 bg-alitas-red px-3 py-1 font-display text-lg font-extrabold uppercase italic text-white">{store.note}</p>}
      <div className="mt-6 flex flex-wrap gap-2">
        {links.map(({ id, href, label, Icon, external }) => (
          <a key={id} href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} data-testid={`store-${id}-${store.id}`} className="chip-link">
            <Icon className="h-4 w-4" /> {label}
          </a>
        ))}
      </div>
    </motion.article>
  );
}
