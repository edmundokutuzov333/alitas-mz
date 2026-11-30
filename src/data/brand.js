export const IG = {
  main: "https://www.instagram.com/alitasmz/",
  jardim: "https://www.instagram.com/alitas.jardim/?g=5",
  desserts: "https://www.instagram.com/alitas.desserts/?g=5",
  matola: "https://www.instagram.com/alitas_matola/?g=5",
};

export const GOOGLE_URL =
  "https://www.google.com/search?q=alitas&oq=alitas&gs_lcrp=EgZjaHJvbWUyBggAEEUYOTIHCAEQABiABDINCAIQLhivARjHARiABDINCAMQLhivARjHARiABDIHCAQQABiABDIHCAUQABiABDIHCAYQABiABDIHCAcQABiABDIHCAgQABiABDIHCAkQABiABNIBCDE3NDJqMGo3qAIAsAIA&sourceid=chrome&source=chrome.ob&ie=UTF-8";

export const SOCIALS = [
  { id: "ig-main", kind: "instagram", label: "@alitasmz", sub: "Instagram principal", url: IG.main },
  { id: "ig-jardim", kind: "instagram", label: "@alitas.jardim", sub: "Alitas Jardim", url: IG.jardim },
  { id: "ig-matola", kind: "instagram", label: "@alitas_matola", sub: "Alitas Matola", url: IG.matola },
  { id: "ig-desserts", kind: "instagram", label: "@alitas.desserts", sub: "Alitas Desserts", url: IG.desserts },
  { id: "facebook", kind: "facebook", label: "AlitasMoz", sub: "Facebook", url: "https://www.facebook.com/AlitasMoz/" },
  { id: "tiktok", kind: "tiktok", label: "@alitasmz", sub: "TikTok", url: "https://www.tiktok.com/@alitasmz" },
  { id: "youtube", kind: "youtube", label: "Alitas", sub: "YouTube", url: "https://youtube.com/channel/UCOmOlICheZX5CnkUxJWINRA" },
];

// Opening hours per weekday, index 0 = Sunday. Hours in Maputo local time.
const MATOLA_WEEK = [[11, 22], [11, 21], [11, 21], [11, 21], [11, 22], [11, 22], [11, 22]];
const JARDIM_WEEK = Array.from({ length: 7 }, () => [10, 22]);

export const STORES = [
  {
    id: "alitas-1",
    name: "Alitas 1",
    short: "Alitas 1",
    sub: "Loja Ronil · Maputo",
    address: "[morada a confirmar]",
    hoursLabel: "[horário a confirmar]",
    week: null,
    call: "+258 87 012 4173",
    whatsapp: "+258 85 792 4173",
    instagram: IG.main,
    maps: "https://www.google.com/maps/search/?api=1&query=Alitas+Loja+Ronil+Maputo",
    pin: { x: 376, y: 252 },
  },
  {
    id: "alitas-delivery",
    name: "Alitas Delivery",
    short: "Delivery",
    sub: "Delivery · Maputo",
    address: "[morada a confirmar]",
    hoursLabel: "[horário a confirmar]",
    week: null,
    call: "+258 86 810 4132",
    whatsapp: "+258 84 710 4132",
    instagram: IG.main,
    maps: "https://www.google.com/maps/search/?api=1&query=Alitas+Delivery+Maputo",
    pin: { x: 428, y: 198 },
  },
  {
    id: "alitas-matola",
    name: "Alitas Matola",
    short: "Matola",
    sub: "Matola",
    address: "Matola · localização no Google Maps",
    hoursLabel: "Seg–Qua 11h–21h · Qui–Dom 11h–22h",
    week: MATOLA_WEEK,
    call: "+258 87 921 0408",
    whatsapp: "+258 84 391 0408",
    instagram: IG.matola,
    maps: "https://www.google.com/maps?q=-25.962543,32.454224",
    pin: { x: 150, y: 262 },
  },
  {
    id: "alitas-jardim",
    name: "Alitas Jardim",
    short: "Jardim",
    sub: "Bairro do Jardim · Maputo",
    address: "Bairro do Jardim, Maputo",
    hoursLabel: "Todos os dias 10h–22h",
    note: "Aberta desde agosto de 2025",
    week: JARDIM_WEEK,
    call: "+258 87 291 8662",
    whatsapp: "+258 84 519 1537",
    instagram: IG.jardim,
    maps: "https://www.google.com/maps/search/?api=1&query=Alitas+Jardim+Maputo",
    pin: { x: 318, y: 168 },
  },
];

export const CATEGORIES = [
  { id: "all", label: "Tudo" },
  { id: "combos", label: "Combos" },
  { id: "burgers", label: "Burgers" },
  { id: "alitas", label: "Alitas" },
  { id: "burritos", label: "Burritos & Tacos" },
  { id: "twister", label: "Twister" },
  { id: "sobremesas", label: "Sobremesas" },
  { id: "bebidas", label: "Bebidas & Extras" },
];

export const CAT_LABEL = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.label]));

export const SPICE_LABEL = ["Sem picante", "Suave", "Médio", "Picante", "Muito picante", "Nível máximo"];

// Only items with a confirmed price carry `price`. Everything else is confirmed by the store on WhatsApp.
export const MENU = [
  { id: "mexican-combo", cat: "combos", name: "Mexican Combo", desc: "1 Mexican Burger + 1 Mexican Burrito + 2 Coca-Cola bombinha.", price: 990, spice: 3, img: "/assets/poster-mexican.jpg", alt: "Cartaz oficial do Mexican Combo do Alitas", poster: true, badge: "Hot" },
  { id: "txonados-mini", cat: "combos", name: "Txonado$ mini", desc: "2 Cheese Burgers + 2 doses de batata + 2 Coca-Cola.", price: 700, spice: 1, img: "/assets/poster-txonados.jpg", alt: "Cartaz oficial do Txonado$ mini do Alitas", poster: true, badge: "New" },
  { id: "picanha-burger", cat: "burgers", name: "Picanha Burger", desc: "Picanha no pão. Simples assim, forte assim.", price: 450, spice: 2, img: "/assets/menu/burger-picanha.jpg", alt: "Burger alto com queijo", illustrative: true },
  { id: "mexican-burger", cat: "burgers", name: "Mexican Burger", desc: "A estrela do Mexican Combo, agora a solo.", price: 450, spice: 3, img: "/assets/menu/burger-mexican.jpg", alt: "Burger duplo com queijo derretido", illustrative: true },
  { id: "cheese-burger", cat: "burgers", name: "Cheese Burger", desc: "O clássico que vem a dobrar no Txonado$ mini.", price: null, spice: 1, img: "/assets/menu/burger-cheese.jpg", alt: "Cheeseburger duplo com pickles", illustrative: true },
  { id: "alitas-picantes", cat: "alitas", name: "Alitas Picantes", desc: "Las mejores. Picantes. Ponto final.", price: null, spice: 5, img: "/assets/menu/wings-1.jpg", alt: "Asinhas de frango picantes", illustrative: true },
  { id: "mexican-burrito", cat: "burritos", name: "Mexican Burrito", desc: "Do Mexican Combo directo para as tuas mãos.", price: null, spice: 3, img: "/assets/menu/burrito.jpg", alt: "Burrito cortado ao meio", illustrative: true },
  { id: "tacos", cat: "burritos", name: "Tacos", desc: "Toque mexicano, fogo moçambicano.", price: null, spice: 3, img: "/assets/menu/tacos.jpg", alt: "Tacos com cebola e coentros", illustrative: true },
  { id: "twister", cat: "twister", name: "Twister", desc: "Enrolado, apertado e pronto a viajar.", price: null, spice: 2, img: "/assets/menu/twister.jpg", alt: "Wrap enrolado cortado ao meio", illustrative: true },
  { id: "alitas-desserts", cat: "sobremesas", name: "Sobremesas Alitas Desserts", desc: "O lado doce do fogo. Pergunta à loja o que há hoje.", price: null, spice: 0, img: "/assets/menu/brownie.jpg", alt: "Brownies de chocolate", illustrative: true },
  { id: "coca-cola-bombinha", cat: "bebidas", name: "Coca-Cola bombinha", desc: "A companheira oficial dos combos.", price: null, spice: 0, img: "/assets/menu/coke.jpg", alt: "Garrafa de Coca-Cola", illustrative: true },
  { id: "coca-cola-sem-acucar", cat: "bebidas", name: "Coca-Cola sem açúcar", desc: "Todo o fogo, zero açúcar.", price: null, spice: 0, img: "/assets/menu/coke.jpg", alt: "Garrafa de Coca-Cola", illustrative: true },
  { id: "dose-batata", cat: "bebidas", name: "Dose de batata", desc: "Batata frita para acompanhar tudo.", price: null, spice: 0, img: "/assets/menu/fries.jpg", alt: "Batatas fritas num cesto", illustrative: true },
];

export const COMBOS = [
  {
    id: "mexican-combo",
    theme: "red",
    title: ["Mexican", "Combo"],
    price: 990,
    poster: "/assets/poster-mexican.jpg",
    items: [
      { qty: 1, label: "Mexican Burger" },
      { qty: 1, label: "Mexican Burrito" },
      { qty: 2, label: "Coca-Cola", note: "bombinha" },
    ],
    layers: [
      { img: "/assets/menu/burger-mexican.jpg", label: "1× Mexican Burger", alt: "Burger (foto ilustrativa)" },
      { img: "/assets/menu/burrito.jpg", label: "1× Mexican Burrito", alt: "Burrito (foto ilustrativa)" },
      { img: "/assets/menu/coke.jpg", label: "2× Coca-Cola bombinha", alt: "Coca-Cola (foto ilustrativa)" },
    ],
  },
  {
    id: "txonados-mini",
    theme: "cream",
    badge: "New",
    title: ["Txonado$", "mini"],
    price: 700,
    poster: "/assets/poster-txonados.jpg",
    items: [
      { qty: 2, label: "Cheese Burgers" },
      { qty: 2, label: "Doses batata" },
      { qty: 2, label: "Coca-Cola" },
    ],
    layers: [
      { img: "/assets/menu/burger-cheese.jpg", label: "2× Cheese Burgers", alt: "Cheeseburger (foto ilustrativa)" },
      { img: "/assets/menu/fries.jpg", label: "2× Doses batata", alt: "Batata frita (foto ilustrativa)" },
      { img: "/assets/menu/coke.jpg", label: "2× Coca-Cola", alt: "Coca-Cola (foto ilustrativa)" },
    ],
  },
];

export const GALLERY_TOP = [
  { src: "/assets/poster-mexican.jpg", alt: "Cartaz Mexican Combo 990 MT" },
  { src: "/assets/chef-bags.jpg", alt: "Chef do Alitas com dois sacos de delivery" },
  { src: "/assets/menu/wings-1.jpg", alt: "Asinhas picantes (foto ilustrativa)" },
  { src: "/assets/poster-txonados.jpg", alt: "Cartaz Txonado$ mini 700 MT" },
  { src: "/assets/menu/burger-mexican.jpg", alt: "Burger (foto ilustrativa)" },
  { src: "/assets/chef-point.jpg", alt: "Chef do Alitas a apontar para o saco Delivery ON" },
];

export const GALLERY_BOTTOM = [
  { src: "/assets/chef-point.jpg", alt: "Chef do Alitas com o saco amarelo" },
  { src: "/assets/menu/burrito.jpg", alt: "Burrito (foto ilustrativa)" },
  { src: "/assets/poster-txonados.jpg", alt: "Cartaz Txonado$ mini" },
  { src: "/assets/menu/tacos.jpg", alt: "Tacos (foto ilustrativa)" },
  { src: "/assets/chef-bags.jpg", alt: "Chef do Alitas — Delivery ON" },
  { src: "/assets/poster-mexican.jpg", alt: "Cartaz Mexican Combo" },
  { src: "/assets/menu/fries.jpg", alt: "Batata frita (foto ilustrativa)" },
];
