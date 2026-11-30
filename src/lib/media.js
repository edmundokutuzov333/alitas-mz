import manifest from "../data/optimized-images.json" with { type: "json" };
// Preserve originals and dimensions. The browser chooses a candidate using
// its real viewport and DPR; never upscale or serve a larger derivative.
export function imageProps(path, sizes, fallbackWidth = 640) {
  const entry = manifest[path];
  if (!entry) return { src: path };
  const variants = [...entry.variants];
  if (!variants.some(v => v.width === entry.width)) variants.push({src:path,width:entry.width});
  const choice = variants.find(v => v.width >= fallbackWidth) ?? variants.at(-1);
  return {
    src: choice?.src ?? path,
    ...(variants.length > 1 ? {srcSet:variants.map(v=>`${v.src} ${v.width}w`).join(", "),sizes} : {}),
    width:entry.width, height:entry.height,
  };
}
export const HERO_SIZES = "(min-width: 1024px) 500px, (min-width: 640px) 460px, calc(100vw - 40px)";
export const MENU_SIZES = "(min-width: 1440px) 440px, (min-width: 1024px) 30vw, (min-width: 640px) 46vw, calc(100vw - 40px)";
