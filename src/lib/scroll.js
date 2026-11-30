export const scroller = { lenis: null };

export function scrollToId(id) {
  const el = document.getElementById(id);
  if (!el) return;
  if (scroller.lenis) scroller.lenis.scrollTo(el, { offset: id === "top" ? 0 : -72, duration: 1.3, force: true });
  else el.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}
