import { STORES } from "@/data/brand";
import { storeStatus } from "@/lib/hours";

const ROAD = "M40 262 C150 255 230 238 300 228 S 410 206 520 212";

function Pin({ store, active, label, onSelect }) {
  const { x, y } = store.pin;
  const color = active ? "#FFD400" : "#E6261F";
  const w = store.name.length * 8.4 + 24;
  return (
    <g transform={`translate(${x} ${y})`}>
      <g pointerEvents="none" aria-hidden="true">
        <circle r="12" cy="-2" fill={color} className="map-ping" />
        <g transform={active ? "scale(1.25)" : undefined}>
          <path d="M0 0 C-11 -13 -14 -21 -14 -28 A14 14 0 1 1 14 -28 C14 -21 11 -13 0 0 Z" fill={color} stroke="#0D0C0C" strokeWidth="2.5" />
          <circle cy="-28" r="5" fill="#0D0C0C" />
        </g>
        {active && <g transform="translate(0 -66)">
          <rect x={-w / 2} y="-15" width={w} height="26" rx="6" fill="#0D0C0C" stroke="#FFD400" strokeWidth="1.5" />
          <text textAnchor="middle" y="4" fill="#FFD400" fontSize="14" fontWeight="800" fontFamily="Barlow Condensed, sans-serif" letterSpacing="1">{store.name.toUpperCase()}</text>
        </g>}
      </g>
      {/* A stationary hit target independent of the animated pulse and label. */}
      <rect x="-21" y="-49" width="42" height="54" rx="12" fill="transparent"
        role="button" tabIndex={0} aria-label={`${store.name} — ${label}`}
        data-testid={`map-pin-${store.id}`} aria-pressed={active}
        onClick={onSelect} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();onSelect();}}}
        className="cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-yellow-400" />
    </g>
  );
}

export function StoreMap({ active, onSelect, now }) {
  return (
    <figure className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-asphalt-2" data-testid="store-map">
      <svg viewBox="0 0 600 440" className="block h-auto w-full" role="group" aria-label="Mapa ilustrativo das lojas Alitas em Maputo e Matola">
        <defs>
          <pattern id="map-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M24 0H0V24" fill="none" stroke="rgba(255,255,255,.05)" />
          </pattern>
          <pattern id="map-water" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
            <line x1="0" y1="0" x2="0" y2="9" stroke="rgba(255,212,0,.16)" strokeWidth="2" />
          </pattern>
        </defs>
        <rect width="600" height="440" fill="url(#map-grid)" />
        <path id="map-bay" d="M600 0 V440 H470 C440 400 455 365 485 338 C520 305 500 280 470 268 C440 255 452 220 492 196 C540 168 548 112 530 72 C518 42 560 12 600 0 Z" fill="#0f0e0e" />
        <path d="M600 0 V440 H470 C440 400 455 365 485 338 C520 305 500 280 470 268 C440 255 452 220 492 196 C540 168 548 112 530 72 C518 42 560 12 600 0 Z" fill="url(#map-water)" />
        <path d="M470 290 C420 300 380 322 330 350 C296 370 270 392 250 440" fill="none" stroke="url(#map-water)" strokeWidth="18" strokeLinecap="round" />
        <path d="M110 80 C150 170 130 300 170 440" fill="none" stroke="rgba(255,255,255,.1)" strokeWidth="2" />
        <path d="M250 40 C300 120 330 190 376 252" fill="none" stroke="#E6261F" strokeOpacity=".45" strokeWidth="2.5" className="map-road" />
        <path d={ROAD} fill="none" stroke="#FFD400" strokeOpacity=".55" strokeWidth="3" className="map-road" />
        <circle r="5" fill="#FFD400">
          <animateMotion dur="8s" repeatCount="indefinite" path={ROAD} />
        </circle>
        <text x="70" y="330" fill="#cbd5e1" fontSize="40" fontWeight="900" fontStyle="italic" fontFamily="Barlow Condensed, sans-serif">MATOLA</text>
        <text x="270" y="110" fill="#cbd5e1" fontSize="40" fontWeight="900" fontStyle="italic" fontFamily="Barlow Condensed, sans-serif">MAPUTO</text>
        <text x="482" y="410" fill="#a1a1aa" fontSize="13" letterSpacing="3" fontFamily="JetBrains Mono, monospace">BAÍA</text>
        <text transform="translate(584 320) rotate(-90)" fill="#a1a1aa" fontSize="12" letterSpacing="4" fontFamily="JetBrains Mono, monospace">OCEANO ÍNDICO</text>
        {STORES.map((s) => (
          <Pin key={s.id} store={s} active={active === s.id} label={storeStatus(s, now).label} onSelect={() => onSelect(s.id)} />
        ))}
      </svg>
      <figcaption className="border-t border-white/10 px-5 py-3 text-xs text-zinc-300">Mapa ilustrativo — a localização exata está no botão Google Maps de cada loja.</figcaption>
    </figure>
  );
}
