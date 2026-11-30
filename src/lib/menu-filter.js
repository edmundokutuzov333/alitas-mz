const fold = value => String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt");
export function filterMenu(menu, { cat = "all", query = "", price = "all", spice = "all", sort = "featured" } = {}) {
  const tokens = fold(query).trim().split(/\s+/).filter(Boolean);
  const rows = menu.filter(item => {
    if (cat !== "all" && item.cat !== cat) return false;
    if (price === "known" && item.price == null || price === "pending" && item.price != null) return false;
    if (spice === "mild" && item.spice > 1 || spice === "medium" && (item.spice < 2 || item.spice > 3) || spice === "hot" && item.spice < 4) return false;
    const searchable = fold(item.name + " " + item.desc);
    return tokens.every(token => searchable.includes(token));
  });
  if (sort === "price-asc" || sort === "price-desc") {
    const direction = sort === "price-asc" ? 1 : -1;
    rows.sort((a,b) => a.price == null ? (b.price == null ? 0 : 1) : b.price == null ? -1 : direction * (a.price - b.price));
  } else if (sort === "spice") rows.sort((a,b) => b.spice - a.spice);
  return rows;
}
