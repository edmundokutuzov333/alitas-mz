import type { CSSProperties } from "react";
import { useEffect, useState, useRef, createContext, useContext, type MouseEvent } from "react";
import { useSyncExternalStore } from "react";
import { createFileRoute } from "@tanstack/react-router";
import capturedCSS from "../styles/site.css?raw";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "ALITAS · Las Mejores Alitas Picantes | Maputo & Matola" }, {name:"description",content:"Alitas, burgers, burritos e combos em Maputo e Matola. Monta o teu pedido e envia à loja pelo WhatsApp."}, {property:"og:title",content:"ALITAS · Maputo & Matola"}, {property:"og:description",content:"Las mejores alitas picantes. Menu, combos e delivery em Maputo e Matola."}, {property:"og:type",content:"website"}, {name:"twitter:card",content:"summary_large_image"}] }),
  staticData: { importedDocument: { html: { "lang": "pt" }, body: { "data-site-import-responsive-incomplete": "class-range-budget", "data-site-import-source-popup": "blocking" } } },
  component: Index,
});

function Index() {
  const importedViewportWidth = useSyncExternalStore(subscribeMobile, () => window.innerWidth, () => 1440);
  const isMobile = importedViewportWidth <= 767;
  useImportedLayout();
  const [ignition, setIgnition] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [items, setItems] = useState<Record<string, number>>({});
  const [category, setCategory] = useState("Tudo");
  const [heat, setHeat] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const close = () => {setMenuOpen(false); setCartOpen(false); previousFocus.current?.focus();};
  const stopHeat = () => {if(timer.current) clearInterval(timer.current); timer.current = null;};
  const startHeat = () => {stopHeat(); timer.current = setInterval(() => setHeat(v => Math.min(1,v + .04)), 60);};
  useEffect(() => {if(heat >= 1) {stopHeat(); setIgnition(false);}}, [heat]);
  useEffect(() => {
    const old = document.documentElement.style.overflow;
    document.documentElement.style.overflow = ignition || menuOpen || cartOpen ? "hidden" : "";
    const key = (e: KeyboardEvent) => {if(e.key === "Escape") close(); if(ignition && e.code === "Space") {e.preventDefault(); if(!e.repeat) startHeat();}};
    const up = (e: KeyboardEvent) => {if(e.code === "Space") stopHeat();};
    window.addEventListener("keydown",key); window.addEventListener("keyup",up);
    if(menuOpen || cartOpen) requestAnimationFrame(() => document.querySelector<HTMLElement>('[data-import-panel] button')?.focus());
    return () => {document.documentElement.style.overflow = old;window.removeEventListener("keydown",key);window.removeEventListener("keyup",up);stopHeat();};
  },[ignition,menuOpen,cartOpen]);
  const go = (id: string) => {close(); setTimeout(() => document.getElementById(id)?.scrollIntoView({behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'}), 20);};
  const add = (name: string) => {setItems(v => ({...v,[name]:(v[name] ?? 0)+1}));};
  const click = (e: MouseEvent<HTMLDivElement>) => {
    if(!(e.target instanceof Element)) return;
    const button = e.target.closest('button'); if(!button || button.closest('[data-import-panel]')) return;
    const label = button.getAttribute('aria-label') ?? ''; const text = button.textContent?.trim() ?? '';
    if(text.startsWith('SALTAR')) {setIgnition(false);return;}
    if(text.includes('Repetir a ignição')) {setHeat(0);setIgnition(true);window.scrollTo(0,0);return;}
    if(label === 'Abrir menu') {previousFocus.current=button;setMenuOpen(true);return;}
    if(label.startsWith('Abrir pedido')) {previousFocus.current=button;setCartOpen(true);return;}
    if(label === 'Voltar ao início' || text.includes('Voltar ao topo')) {go('top');return;}
    if(button.getAttribute('role') === 'tab') {setCategory(text);return;}
    if(text.includes('Ver o menu')) {go('menu');return;}
    if(text.includes('Pedir agora') || text.includes('lojas abertas')) {go('lojas');return;}
    if(text.includes('Começar o pedido')) {go('menu');return;}
    if(text.includes('Adicionar')) {const a=button.closest('article'); const name=a?.querySelector('h3')?.textContent ?? a?.querySelector('h2')?.textContent?.replace(/\s+/g,' ').trim(); if(name) add(name);return;}
    if(button.closest('nav')) {go(text.toLowerCase());}
  };
  return (
    <PageContext.Provider value={{category, count:Object.values(items).reduce((a,b)=>a+b,0)}}>
      <style>{capturedCSS}</style>
      <div id="root" className={ignition ? "alitas-app" : "alitas-app ignited"} onClick={click}>
        <div className="[min-height:100vh]">
          {ignition && <div className={"ignition fixed inset-0 z-[100] select-none overflow-hidden \x62g-asphalt text-white [&]:touch-none"} style={{ opacity: "1", "--heat": heat } as CSSProperties} role="dialog" aria-modal="true" aria-label="Abertura do site Alitas">
            <div className="asphalt-tex absolute inset-0" aria-hidden="true" />
            <div className="ign-glow absolute inset-0" aria-hidden="true" />
            <picture style={{ display: "contents" }}>
              <source media="(max-width: 767px)" srcSet="data:image/webp;base64,UklGRnoMAABXRUJQVlA4WAoAAAAwAAAAhQEASwMASUNDUMgBAAAAAAHIAAAAAAQwAABtbnRyUkdCIFhZWiAH4AABAAEAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAACRyWFlaAAABFAAAABRnWFlaAAABKAAAABRiWFlaAAABPAAAABR3dHB0AAABUAAAABRyVFJDAAABZAAAAChnVFJDAAABZAAAAChiVFJDAAABZAAAAChjcHJ0AAABjAAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAAgAAAAcAHMAUgBHAEJYWVogAAAAAAAAb6IAADj1AAADkFhZWiAAAAAAAABimQAAt4UAABjaWFlaIAAAAAAAACSgAAAPhAAAts9YWVogAAAAAAAA9tYAAQAAAADTLXBhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABtbHVjAAAAAAAAAAEAAAAMZW5VUwAAACAAAAAcAEcAbwBvAGcAbABlACAASQBuAGMALgAgADIAMAAxADZBTFBIwwIAAA2QbNu2aTtzn3MR27Zt20kp5dTyCfmCfIXtko2Sbdu8xsPR3tXotuz1NCNiAkD/0//0P/1P/9P/9D/9T//T//Q//U//0//0P/1P/9P/9D/9T//T//Q//U//0//0P/1P/9P/9D/9T//T/02AVEmnxghA8+Za5QSgRTUSvgDkW7hlCGCYj0D/0//0fyOkrVtlPQlo78WKEpBLhpDAUhn0P/1P/9fRdBytJcDVTiQB2okggZEG/U//0//0P/3fGGKzNl5BAlpVJ8PAqrgq/CfVNAsUrGpMBf+kqjIsq68hggZNhI23KkaWQTnaVKD2sdqSXVDNjarVlacMF3YxFhnlhpWnOg/LGMaAEPbf1MQiSKAOQf/T//Q//U//0//0P/1P/9drTySiWmP/VEvfjXz7Fw+AeGD/fBXXPgSwFID+p//pf/a8eYuMBExZ5n3bLQF3opE/0vYv1Rl+Fez/hS7dLkAAM6e/o5FbR2kjAMox0AIAwEAATQQZNEJA/9P/pGUcgQSoJDwjACaEggTWQmxjrXMisGD4Vk8CXn5TkMD3n0D/0///ib0HPv0pAPFZH7pdFYDAb1kDCTyGmAgEBTSh0o0FWgDc5mG8Stu/hA8kfPvnJZTxYf91lTKQQKNB/zcc3HPMl4cCoFa86vk4Zf9gFCTQnBn4RQLw+REaPneboUYLQCKEGwiAdqAhgH5oIIFGg/6n/+sgJ2dn7knA6EltNvgCEMRDBwL4YH8AEfyMX+hOzT2zbr901Jg2e8sC8LyUggR6B0H/N7l20uov22oFYNWVnvF7laEjMjbj7oTyB1REtc2stRnHboWojOaUgtVMo1JuRiPq06JbEtBnqXMoJQCf3oeQQLMLDXa2X5y5Umv/1NEXHX+ut3zJNQNfvEhh5lVj95YOetPpSQzvYfm9JGrWrchYv4sPB13BMVj/mgOv0eRYAFZQOCDABwAAMGsAnQEqhgFMAz4xGIhEIiGIXMAQAYJaW7jwAZIHde8Z9O3AH8A9++gBF64//V/zL1QrzdMB+D/gn9f/lf7m/3fgAP0M/wn9O/cb+6/ID+Af0D+AdQD9Jv9r/qPYP/sH8A7AD+a/z71AP6J7AH6q+wB/Cf7F/6fYz/oH+e/tv7x/QP+wf/P/yP/s+Qv9Q/+R+f/cAegB6n/RX+GfgZ+jP6AdrNdfHBHTJf2AA9P379+/fv379+/fv379+/fv379+/fv379+/fv379+/fv379+/fv379+/fv379+/fv379+/fv379+/fv379+/fv379+/fv379+/fv379+/fv379+/fv379+/fv379+/fv379+/fv379+/fv379+/fv379+/fv379+/fv379+/fv379+/fv379+/fv379+/fv379+/fv379+/fv379+/fv379+/fv379+/fv379+/fv379+/fv379+/fv379+/fv379+/fv379+/fv379+/fv379+/fv379+/fv379+/fv379+/fv379+/fv379+/fv379+/fv379++xPLjBAoUKFChQoUKFCf2M+kECBAgQIECBAgQIECBAgQIEBVwLr8NpGGnSCBAgQIECBAgQIECBAgQIECBAgKyI5ZAPHjx48ePHjxvl/fNihQoUKFChQoUKFChQoUKFChQoUKFChQoUKFChQoUKFChPsLJtcLIzefcgilXBqy06jv7oEA8ePHjx4EO1VuLNcJ27U3qSQPHjx48ePHjx48ePHjx48ePHjx48ePHjx48ePHjx48ePHjx48ePHjx48ePHjx48ePHjx48ePHjx48ePHjx4EXDSstDAKFChQoUKFChQoUKFChQoUKFChQoUKFChQoT+kZvQoUKEY9fV6K5AF91ChQoUKFChQoTfBVR06c1OE7UzWpYsWLFixYsWLFHCBby4QBlGNUD1OnTp06dOnTp06dOnTp05oJyvc0CAePHjx43rCLXaLU+qcShP7BQrp06dOaprW8ePHjx47ZyLAIFrePGGChXTp06dOnNCNGut7fAezZs2bNmwUfgQdICZORSa+/fv379+/fv32YKl0SE2KFChQoUKEZfvmHT/b7L7HbM7IqBwB0kATL379+/fv379uG7DyUO0UEiM+j0AAA/vp1kAAAAAAAAAAAAAAAAAAAAAAAAftiVf/F/IKyP/hP+y3/4BBFdzwWGpiEj2JnA/78Y2k9ahPGAAAcUlLOK7XwBMZC+4BxnsXjuwWnPKlJ9Ss2buPz+NDfqAB1ezsP/yPAR45BemIpfn27+ddTcq4KBmfQA4fNRHSteICzH8xGkSRfMpyfycYvuUBFnWn0Wm34AAAAAP/meW4eGvObkHhwG9G5JI+fKB/ji9HdF4kPJl31gqtGuoU8SzbzX62rdIKaVC0mOVbpIYPfyic//8Tv6vnAlW2OyR3D+0X3MOep1yX3d5qDQfXaZTDXWjezJbYu5mvr3ZkUsjBCvnUb5N0C3EntXRAz58smZgsMjPjFfcuT0nZIBpfp21RqrQPeZV4el/drEvUG64UyxH//GSap4jFzDceV/gkN7UfgI/Lf0JlaydN9waQZjIKeE4FH8Yp0FWUyAf+dnD5NVHuE0FOZ71yNCJGc3ZJzB9NBq6Cd8hgAAAAAAHP9ELkLjb2Ww8K8W+cbawYshN87Jg5yxQ3j9dP+W3aQ768YSrBn5Sn5ABBeqIb//vxi3DfgVkSqlXxNKOa8s+YfE1jTXUs6I1K3ydgQNZbKECBh9i/dj280t3Qfd5EbyLIu37kGBa/OcCgdnwZitq8HEshOSY58RaUuS1PWYbxX2+hiv6xC1KlLjDcvL8ye5MffsAHGAmQ28sZTnyl/RIZMWR51wQP8DBiHYlBMBam7E3G7DkdM8le3kCz3smdHmjjCU8Ea7Q7Wk50FDhG+604WHkjTBgDcZBFbKT5V4Q1tLcVP6QRI8Nn+yG/DSd5j/DAfGPvf1o+B+1IIZ+S+rYspNRt0oB3iA3rXkKKCW6CNA6idgcvsJokpBnaFhD7lk3BOEmTXuinMNz/R+gdX8iJvk9mG/5MufTRnmAALX8PPf8P2v/tKw2J9kYATmo0NVmGHPs6mye9qvKhAYy0pM2c5f5Bow7Xi6D5cYtVOVBtvR8qfADMG3NWy2JGkpYG5oi287bHXufzfcNCjTImQn2Q+lIyKFwABISlLdM6T/nPJ7hG4Vg2PsF2kUt4O1Ky87wgUVCNwFkENcr7yO9DwdCLnirbqogHVAZCmQQr8Iks6gRyK6zfC+a6H67vMZlE6RV6nlPzkhUPpGqFiUfq5ERmzTolUxYrZu6qGPv8rnYw39AEbHU5uOzkcqn2EHjpz1feDp2oF4E16yKjrqKt776EMcY/jdGOrnjLADDuPFmrt/EeG/5zxe4InLlP/CshvinJY0NbKpxE08Yi+OvE3KBTXlXi8HHBS/7Z1yix/+ieI1//3+l//wCWun37zqG6Z7fh+a3JVGTiaZLxYJMN9dg7NBw59rM84GXaJUKxEHbitEwSBy++ttt93QLBsQuzv6zSYQJAiyCOwwSzYFnbXALr5NHolafCast/xh4FMClrCpyie+Owb5X/n1L8Dmpcw9aN8BE3rYViKedq75l49oAUKgAAAAA==" />
              <img className="pointer-events-none absolute inset-0 z-[5]" style={{ width: "100%", height: "100%" }} aria-hidden="true" width="1536" height="864" data-site-import-responsive="6" src="data:image/webp;base64,UklGRowUAABXRUJQVlA4WAoAAAAwAAAA/wUAXwMASUNDUMgBAAAAAAHIAAAAAAQwAABtbnRyUkdCIFhZWiAH4AABAAEAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAACRyWFlaAAABFAAAABRnWFlaAAABKAAAABRiWFlaAAABPAAAABR3dHB0AAABUAAAABRyVFJDAAABZAAAAChnVFJDAAABZAAAAChiVFJDAAABZAAAAChjcHJ0AAABjAAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAAgAAAAcAHMAUgBHAEJYWVogAAAAAAAAb6IAADj1AAADkFhZWiAAAAAAAABimQAAt4UAABjaWFlaIAAAAAAAACSgAAAPhAAAts9YWVogAAAAAAAA9tYAAQAAAADTLXBhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABtbHVjAAAAAAAAAAEAAAAMZW5VUwAAACAAAAAcAEcAbwBvAGcAbABlACAASQBuAGMALgAgADIAMAAxADZBTFBIEwQAAA0ktW3bMNL/ZzttyhwRE0Dtf5mPhjEXwDXnaqGVhgIIJg657CRZ23ZMzvP9pdi2bduaO9lAVuCRzVE2kJHNkW3bahQaZf3fvDuuJ/VExAQABeLvP4qIhPzvv//++++///7777///vvvv//++++///7777///vvvv//++++///7777///vvvv//++++///7777///vvvv//++++///7777///vvvv//++++///7777///vvvv//++++///7777///vvvv//++++///7777///vvvv//++++///7777///vvvv//++++///7777///vvvv//++++///7777///vvvv//++++///7777///vvvv//++++///7777///vvvv//++++///7777///vvvv/zvv//yv//+M91Aq1CS+pmRsSY3XebXOJvwNoowv8qyZlXg/h8jkP/9l//lf//lf/nff/lf/ve/0N9bL5O2zM/TJuFPRJlf/TjQIMb84vWBGJh/PtgwZagf0lHI/yzUc2Lcz2nhVmWpn806BtyvxIX8L//7L//L//7L//K///K//O+//F88oNfkLPUzsI5L/axrQP5dy/7kf/nff/lf/vdf/pf//ffff//9978Q06oyzf18napCdM7MDpzK15zMMwM63xzp+mU1B0nw+dBzH8j/lyz7k//991/+999/+d9//4vyDjhJ8tcI8Tz3i4H9J132J//777/8L//L/yg6Bq5lfgYWhvtZkD9rAAvq5xqwf0v/5H//5X/533/5X/73X/6X//2X/+V//+V/+d//YmCdenFL/RoMznjv5Jhf22Au0CDM/BL1gASYf1m8YRjUP/ctCvnff/lf/ve/2PBA34blry3za+FGW1XFmF/LINAswvzedfYmQ2D+0Uf+PLi/m4D87///HE3DqP1D1KzSpSz1J6S8F9w/Qg2WXHtGWdoFs3Ublf0Rip31gLLGGgAx/Bl+B85aFmpWDurvfoxA/pf/5X/5/1e6yaDQ80IXZ1iTR8F/mCaVtHhXXuDS2qns8OYfpmhDxFDgGgrULcU/zFcQQqFr9loS/zLn3uMf2WbT4ufsbxoLHpqqH/xE/e53jBhQ/4r9kP/991/+999/+d9//+V///2X//33X/733/+Cye5zS47Eqd+yB23Lz1O/jB/+DPXbO+dNHtT/5R7I/yt4Opckud+CceH13G/4va4fuN/W5l/A/YM3IP/773/x2/2D5dzPPy18h/tl9vnxc3bmPPnCwVCJn3TbBd8OkbCfdsmBduD+7jnI/1iZVfXXZKnfoIHxTw+o3+Pnfh+ov92Qgfwv/8v/8n+Ruj0nXPzAf8YsXR78fVttPOv4T6i0Ln7fn/e7Cf779jh+47efBPv/Tv/kf8ESAFZQOCCCDgAA8DwBnQEqAAZgAz4xGIlEoiGIHNQQAYJaW7hd/4AXwB+gCN/h//Fadv5C3DtaODv8F/Lv3H/pPuA/vHsA8wD9G/7t/S/3J/unwAf0D2Afrl6gP5B/FP9V/oPYN/2f+S9ynoAfzz+SeoB/dvYA9AD9gPUs/o3+9/xP73/QR+yv7DfAF+pH/Q/PjuAPQA9VfoV/APwf/QD9L/493BgSYuDVX6gHRa9AD9bgENvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU7qMTMcDXLTb/ZhvG7IWYbxuyFmG8bshZhvG7IWYbxuyFmG8bshZhvG7IWYbxuwpuyzsw3jdkLMN43ZCzDeN2Qsw3jdkLMN43ZCzDeN2Qsw3jdkLMN43ZCzDXARWxQTEN43ZCzDeN2Qsw3jdkLMN43ZCzDeN2Qsw3jdkLMN43ZCzDeN2Qsw3jYHG1ZsNmtTvfDZrU73w2a1O98NmtTvfDZrU73w2Yxifa8gR6Uw2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvaCuZAB1xrKSFmG8bshZhvG7IWYbxuyFmG8bshZhvG7IWYbxuyFmG8bshZhvG7IWWymFVAWm3+zDeN2Qsw3jdkLMN43ZCzDeN2Qsw3jdkLMN43ZCzDeN2Qsw3jdkLMN43ZCzDeN2Qsw3jdkJoKZb/mgQ4UKpU/pyNmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73wylMIbe+GzWp3vhs1qd74bNane+GzWp3vhs1qd74bNane+GzWp3vhs1qd74bNane+GzWp3vhs1qd74bNane+GzWp3vhs1qd74bNane+GwiWs0ovr/ZhvG7IWYbxuyFmG8bACv8ljBORs1qd74bNane+GzWp3vhs1qd74bNane+GzWp3vhs1qd74bNane+GzVIYHw298NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvfDZrU73w2a1O98NmtTvemQVFezkbNane+GzWp3vhs1qd74bNane+GzWp3vhs1qd74bNane+GzWp3vhs1SDEOh1+GheN2Qsw3jdkLMN43ZCzDeN2Qsw3jdkLMN43ZCzDeN2Qsw3jdkLMN43ZCzDeN2QswkCak1mm7mDQvG7IWYbxuyFmG8bshZhIR196G+GzWp3vhs1SK5kDQvG7IWGIKS9Cu7IWYbxuyFmG8bshZhvG7ITRXNo0LxuyFmG8bshNBpSvfACdgLTb/ZhvGwBTMTbETkbNandQDxcr2Vim/2YbxuyFmG8bshZhvG7IWGAf/Vw9C8bshZhvG7IWYbxuyFmG8UHDcYb/zx2AtNv9mG8bshZhvG7IWYbxuyFmG8bshZhvG7IWYbxuyFmG8bshZhvG7IWYbxuyFmG8bshZhvG7IWYbxuyFmG8bshZhvG7IWYbxuyFmG8bshZhvG7IWYbxuyE0VzaNC8bshZhvG7IWYbxsCoNC8bshZhvG7IWYbxuyFmG8bshZhvG7IWGIKS55ZhW02/2GLUZwuheN2Qsw3jdkLMN42Buyzsw3jdkLMN43ZCzDeN2Qsw3jdkLDH4nI2YxZAq+DonPfQLNane+GzWp3vhs1qd74bNane+GzWp3vhs1qd74bNane+GzWhGJ+aEGt6r82dmG8bAlrNEGR1ZsNmtSJUBJRVpt/sw3jdkLMN43ZCzDeN2Qsw3jdkLMN43ZCabss7MN2QAP7/oCEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECEeqsRiLKrkZbAtPzghtqz/3Yvrth9TA/HARSKYDMN62HJ9ilm3AJhvPD322cIDutPwTrB/EAxIAAAAAF30A4wuQInxeT61iOtfE0Xs/1IgXXbNV/6+1ZnwYdF/MsKLe2Jf+aE2gFi8zhjWZMAAAASvJgW8GOuOfNw8tZJ2mHDF+LodIj9jz/Sr5eP//V0H//q0CpLZkx7U66yczviHFX3EdqKngqvkrjAYuAAAAAA3FRLj0yIIaaM7/jDWONlap4jc8WxHBLMRekaX8FccEd/3Fr7Nw1sbvdKYgjZjgwvMIdC7sAAAAAAAdm/K86vzO86XI0hx4QCD64IijY/Kcs7lBlJFqlV9qykyKDkiPvlbPF64LYoxMftsMicJbTuC5/ed5jS7RELbFYUmuhqFmbfc9qzbwaxPXLkxWLG+2tLYo7LvrLngsQjR4zy/I7jpyi4m8CnwAAAAAAAAW8R0uF5fy433ucmXtkvP5OmdOfG6TMYR8+SPLNg4mSOl8fn/5cE0+mNorHCx7kj8ocN+rpebv9KzFN7zbrdWlrUfWfVf/DuPg+U96KG373k0s5i7SfTHb7AzYal1m9OP6m+aUAAAAAAAACmZciJKSSLD9+NTP0i/kXKmolBOqWoSs6AAAvi+58meDDMWy7+ORVbRgcHVVR4bnQSRbiXjTCAAAdJJg2Ah1T2IHiefaxX15wns6irf8732A+ep1px7fbvBpnGWnOXfNBIefHBC5Aokt51FTf4uObaSEEG5IGhs/+KeOpq7e7p9qDFP9yI8rLvlFTrfhMlJomyIWQUmAYoAGdpsqY5GqM3UMmUbusNsk12VWhmS4pX2vO6x+52arqYCJsPHj6WHrQAXxhNume1+g7vBsYLwDyvPzmKaFGMtXZ7zeIqeNvgDWjkYZbjT1AvXxUWEGT5MzdJTQXC1MwsQIHLsLYBwIywuSms8+3YI0VekM9BQQowV2b7IshU0BACHiUgBl2+g753Jwbad7HUfw6Gz72E4dCJfk3ic3xzFV2R99+4eNkAimLO7J5kiohvAAAAAAAAgNrCUJ30LYlsDyKPjJVlQ8xJb/Y7/v/G01CY8tgO2bGAO7HI94ZFnme5x+i26pd7ACc3SzbrV1acNCe4ABiO57LUdZ8Q355ZntPswiiEyw5ljP+T4VTPoYZHYy1eX4AAQH99RR//0W1XdaanfYrPP59Tfxr/6LdCZQtiV9sUNN8w+YEigwOxT0QC7kxc57HZZW3dkliIEHrHB8gNcTEGGlzqv5y2oCDlyaVIkYFpgE1LAAEV+lRJl7/IAGheBXto0EbeiahMeHjaYyyW80+CgQLwDyvRf8sfejABNcMnNQr1JlpRtuy4wFwhv2GRZ5nubt4FgeLmDX+9jvbCvrbqfVaaXev1CIO+T1mTgSNdsjPKkrPSYD//+kL7JFP2A7T3dW2raVcNN6TpCsnpDg5b14AAAAAA" data-site-import-static-fallback="canvas" alt="" />
            </picture>
            <div className={"absolute \x69nset-x-0 top-0 z-20 flex items-center justify-between \x70x-4 \x70y-4 \x73m:\x70x-8 \x73m:\x70y-6"}>
              <p className={"\x66ont-mono \x74ext-xs text-zinc-300 [letter-spacing:0.25em]"}>ALITAS<span className={"hidden \x73m:\x69nline"}> · MAPUTO / MATOLA</span></p>
              <div className="flex items-center gap-2">
                <button className={"grid h-11 w-11 shrink-0 place-items-center rounded-full \x62order transition-colors \x62order-white/\x320 \x62g-white/\x35 text-zinc-100 \x68over:\x62order-alitas-yellow \x68over:\x74ext-alitas-yellow"} type="button" aria-pressed="false" aria-label="Ligar som" title="Som desligado">
                  <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z" />
                    <line x1="22" x2="16" y1="9" y2="15" />
                    <line x1="16" x2="22" y1="9" y2="15" />
                  </svg>
                </button>
                <button className={"h-11 whitespace-nowrap rounded-full \x62order \x62order-white/\x325 \x70x-4 \x66ont-display \x74ext-lg \x66ont-extrabold italic \x74racking-[\x30.\x314em] text-white transition-colors \x68over:\x62order-alitas-yellow \x68over:\x62g-alitas-yellow \x68over:\x74ext-asphalt \x73m:\x70x-5"} type="button">SALTAR ›</button>
              </div>
            </div>
            <div className={"relative z-10 flex h-full flex-col items-center justify-center \x70x-3 pb-8 pt-16"}>
              <p className={"\x66ont-display text-[5.5vw] \x66ont-extrabold text-alitas-yellow \x73m:\x74ext-4xl [letter-spacing:0.32em]"} style={{ opacity: "0.65" }}>LAS MEJORES</p>
              <div className="flex items-center justify-center [perspective:1000px]">
                <svg className={"w-[15vw] shrink-0 [&]:max-w-[240px] [overflow:visible]"} style={{ opacity: "0", transform: "translateX(120px) rotateY(85deg)" }} viewBox="0 0 300 250" aria-hidden="true">
                  <path d="M300 8 H2 L46 54" stroke="#E6261F" strokeWidth="6" fill="none" strokeDashoffset="0px" strokeDasharray="0px 1px" {...({ pathLength: "1" } as any)} />
                  <polygon points="300,24 8,24 34,46 300,46" fill="#E6261F" stroke="none" strokeWidth="2" opacity="0" />
                  <polygon points="300,54 52,54 78,76 300,76" fill="#0D0C0C" stroke="#FFD400" strokeWidth="2" opacity="0" />
                  <polygon points="300,84 96,84 122,106 300,106" fill="#FFD400" stroke="none" strokeWidth="2" opacity="0" />
                  <polygon points="300,114 140,114 166,136 300,136" fill="#0D0C0C" stroke="#FFD400" strokeWidth="2" opacity="0" />
                  <polygon points="300,144 184,144 210,166 300,166" fill="#E6261F" stroke="none" strokeWidth="2" opacity="0" />
                  <g opacity="0">
                    <polygon points="168,176 112,212 140,212 92,248 196,196 164,196 206,176" fill="#E6261F" stroke="#0D0C0C" strokeWidth="3" />
                    <polygon points="96,170 52,198 72,198 36,226 116,186 92,186 124,170" fill="#0D0C0C" stroke="#FFD400" strokeWidth="2.5" />
                  </g>
                </svg>
                <div className={"relative \x2dmx-[\x30.\x35vw] \x66ont-display text-[23vw] \x66ont-black \x6ceading-[\x30.\x38] \x73m:\x74ext-[\x319vw] \x6cg:\x74ext-[\x313.\x35rem] [filter:drop-shadow(0_0_calc(var(--heat)*26px)_rgba(255,100,20,.85))]"} style={{ transform: "none" }}>
                  <span className={"\x6futline-chrome block [-webkit-text-stroke:1.5px_rgba(226,232,240,0.6)]"}>ALITAS</span>
                  <span className="chrome absolute inset-0 block [clip-path:inset(calc((1_-_var(--heat))*100%)_0_0_0)]" aria-hidden="true">ALITAS</span>
                </div>
                <svg className={"w-[15vw] shrink-0 [&]:max-w-[240px] [overflow:visible]"} style={{ opacity: "0", transform: "translateX(-120px) scaleX(-1) rotateY(85deg)" }} viewBox="0 0 300 250" aria-hidden="true">
                  <path d="M300 8 H2 L46 54" stroke="#E6261F" strokeWidth="6" fill="none" strokeDashoffset="0px" strokeDasharray="0px 1px" {...({ pathLength: "1" } as any)} />
                  <polygon points="300,24 8,24 34,46 300,46" fill="#E6261F" stroke="none" strokeWidth="2" opacity="0" />
                  <polygon points="300,54 52,54 78,76 300,76" fill="#0D0C0C" stroke="#FFD400" strokeWidth="2" opacity="0" />
                  <polygon points="300,84 96,84 122,106 300,106" fill="#FFD400" stroke="none" strokeWidth="2" opacity="0" />
                  <polygon points="300,114 140,114 166,136 300,136" fill="#0D0C0C" stroke="#FFD400" strokeWidth="2" opacity="0" />
                  <polygon points="300,144 184,144 210,166 300,166" fill="#E6261F" stroke="none" strokeWidth="2" opacity="0" />
                  <g opacity="0">
                    <polygon points="168,176 112,212 140,212 92,248 196,196 164,196 206,176" fill="#E6261F" stroke="#0D0C0C" strokeWidth="3" />
                    <polygon points="96,170 52,198 72,198 36,226 116,186 92,186 124,170" fill="#0D0C0C" stroke="#FFD400" strokeWidth="2.5" />
                  </g>
                </svg>
              </div>
              <div className={"mt-2 flex items-center gap-3 \x73m:\x6dt-3"}>
                <span className={"h-[3px] w-10 \x62g-alitas-red \x73m:\x77-20"} style={{ transform: "scaleX(0.2)", transformOrigin: "100% 50% 0px" } as CSSProperties} />
                <p className={"\x66ont-display text-[6.5vw] \x66ont-black italic \x74racking-[\x30.\x312em] text-alitas-red \x73m:\x74ext-5xl"} style={{ opacity: "0.5", transform: "none" }}>PICANTES</p>
                <span className={"h-[3px] w-10 \x62g-alitas-red \x73m:\x77-20"} style={{ transform: "scaleX(0.2)", transformOrigin: "0% 50% 0px" } as CSSProperties} />
              </div>
              <div className={"mt-3 flex items-start gap-2 \x73m:\x67ap-4"} aria-hidden="true">
                <svg style={{ width: "calc(0.72 * clamp(26px, 5vw, 58px))", marginTop: "0px", opacity: "0", transform: "scale(0) rotate(-180deg)" }} viewBox="0 0 24 24">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="#E6261F" stroke="#0D0C0C" strokeWidth="1.4" />
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="#FFD400" transform="translate(7.2 7.6) scale(0.4)" />
                </svg>
                <svg style={{ width: "calc(0.86 * clamp(26px, 5vw, 58px))", marginTop: "10px", opacity: "0", transform: "scale(0) rotate(-180deg)" }} viewBox="0 0 24 24">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="#E6261F" stroke="#0D0C0C" strokeWidth="1.4" />
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="#FFD400" transform="translate(7.2 7.6) scale(0.4)" />
                </svg>
                <svg style={{ width: "calc(1.1 * clamp(26px, 5vw, 58px))", marginTop: "16px", opacity: "0", transform: "scale(0) rotate(-180deg)" }} viewBox="0 0 24 24">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="#E6261F" stroke="#0D0C0C" strokeWidth="1.4" />
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="#FFD400" transform="translate(7.2 7.6) scale(0.4)" />
                </svg>
                <svg style={{ width: "calc(0.86 * clamp(26px, 5vw, 58px))", marginTop: "10px", opacity: "0", transform: "scale(0) rotate(-180deg)" }} viewBox="0 0 24 24">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="#E6261F" stroke="#0D0C0C" strokeWidth="1.4" />
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="#FFD400" transform="translate(7.2 7.6) scale(0.4)" />
                </svg>
                <svg style={{ width: "calc(0.72 * clamp(26px, 5vw, 58px))", marginTop: "0px", opacity: "0", transform: "scale(0) rotate(-180deg)" }} viewBox="0 0 24 24">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="#E6261F" stroke="#0D0C0C" strokeWidth="1.4" />
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="#FFD400" transform="translate(7.2 7.6) scale(0.4)" />
                </svg>
              </div>
              <div className={"mt-6 flex flex-col items-center gap-4 \x73m:\x6dt-7"} style={{ pointerEvents: "auto", opacity: "1", transform: "none" }}>
                <button className={"relative grid h-36 w-36 select-none place-items-center rounded-full \x6futline-none [\x2dwebkit-touch-callout:\x6eone] \x66ocus-visible:\x72ing-4 \x66ocus-visible:\x72ing-alitas-yellow/\x360 \x73m:\x68-40 \x73m:\x77-40 [&]:touch-none"} type="button" onPointerDown={startHeat} onPointerUp={stopHeat} onPointerLeave={stopHeat} aria-label="Segura para acender o site">
                  <span className={"ign-pulse absolute inset-0 rounded-full \x62order-2 \x62order-alitas-yellow/\x360"} aria-hidden="true" />
                  <span className={"ign-core absolute inset-2 rounded-full \x62order \x62order-white/\x310 \x62g-asphalt-2"} aria-hidden="true" />
                  <svg className={"absolute inset-0 \x2drotate-90"} viewBox="0 0 100 100" aria-hidden="true">
                    <defs>
                      <linearGradient id="ign-ring" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0" stopColor="#FFD400" />
                        <stop offset=".55" stopColor="#FF5722" />
                        <stop offset="1" stopColor="#E6261F" />
                      </linearGradient>
                    </defs>
                    <circle cx="50" cy="50" r="46" fill="none" stroke="rgba(255,255,255,.1)" strokeWidth="3" />
                    <circle style={{ strokeDashoffset: "289.027" } as CSSProperties} cx="50" cy="50" r="46" fill="none" stroke="url(#ign-ring)" strokeWidth="5" strokeLinecap="round" strokeDasharray="289.02652413026095" strokeDashoffset="289.02652413026095" />
                  </svg>
                  <span className={"relative h-16 w-16 \x73m:\x68-[\x34.\x35rem] \x73m:\x77-[\x34.\x35rem]"} aria-hidden="true">
                    <svg className="absolute inset-0 h-full w-full text-zinc-400" viewBox="0 0 64 64" aria-hidden="true">
                      <path d="M45 17c7 3 10 11 7 20-4 13-19 22-36 22-5 0-7-4-2-6 13-6 19-15 21-27 1-6 4-10 10-9z" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
                      <path d="M44 18c-1-5 1-9 6-12" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
                    </svg>
                    <svg className="ign-hot absolute inset-0 h-full w-full [filter:drop-shadow(0_0_calc(var(--heat)*16px)_#ff5722)]" viewBox="0 0 64 64" aria-hidden="true">
                      <defs>
                        <linearGradient id="chili-hot" x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0" stopColor="#FFD400" />
                          <stop offset=".45" stopColor="#FF5722" />
                          <stop offset="1" stopColor="#E6261F" />
                        </linearGradient>
                      </defs>
                      <path d="M45 17c7 3 10 11 7 20-4 13-19 22-36 22-5 0-7-4-2-6 13-6 19-15 21-27 1-6 4-10 10-9z" fill="url(#chili-hot)" stroke="none" strokeWidth="3" strokeLinejoin="round" />
                      <path d="M44 18c-1-5 1-9 6-12" fill="none" stroke="#16a34a" strokeWidth="3.5" strokeLinecap="round" />
                      <path d="M41 26c2 3 2 7 0 10" stroke="#FFF4DC" strokeOpacity=".75" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                    </svg>
                  </span>
                </button>
                <p className={"text-center \x66ont-display \x74ext-2xl \x66ont-extrabold italic \x74racking-[\x30.\x312em] \x73m:\x74ext-3xl"} aria-live="polite">SEGURA PARA ACENDER</p>
                <div className={"flex items-center gap-2 \x66ont-mono \x74ext-xs"}>
                  <span className={"rounded-full \x62order \x70x-3 \x70y-1 transition-colors \x64uration-300 \x62order-white/\x315 text-zinc-400"}>SUAVE</span>
                  <span className={"rounded-full \x62order \x70x-3 \x70y-1 transition-colors \x64uration-300 \x62order-white/\x315 text-zinc-400"}>PICANTE</span>
                  <span className={"rounded-full \x62order \x70x-3 \x70y-1 transition-colors \x64uration-300 \x62order-white/\x315 text-zinc-400"}>TXONADO$</span>
                  <span className="ml-1 tabular-nums text-zinc-300"><span>{Math.round(heat*100).toString().padStart(3,"0")}</span>%</span>
                </div>
                <p className={"hidden \x74ext-xs text-zinc-400 \x73m:\x62lock"}>Mantém o botão pressionado — ou segura a tecla espaço.</p>
              </div>
            </div>
            <p className={"absolute \x69nset-x-0 bottom-4 z-10 text-center \x66ont-mono \x74ext-xs text-zinc-400 [@\x6dedia(\x6dax-height:\x3820px)]:\x68idden [letter-spacing:0.2em]"}>★ CERTIFICADO HALAL ★ DELIVERY ON ★</p>
          </div>
          }
          <div className="grain" aria-hidden="true" />
          <ImportedHeader />
          <main>
            <ImportedSectionLasMejoresAlitasPicantes />
            <ImportedSectionLasMejoresAlitasPicantes2 />
            <ImportedSectionCombosEmDestaque />
            <ImportedSectionEscolheoTeuFogo />
            <div className={"relative \x6dx-auto max-w-[1440px] \x70x-5 \x73m:\x70x-8"} aria-hidden="true">
              <svg className="h-8 w-full [overflow:visible]" viewBox="0 0 1200 40" preserveAspectRatio="none">
                <polyline points="0,20 520,20 556,3 588,37 618,8 646,30 676,20 1200,20" fill="none" stroke="#FFD400" strokeWidth="3" strokeLinejoin="miter" strokeDashoffset="0px" strokeDasharray="1px 1px" {...({ pathLength: "1" } as any)} />
              </svg>
            </div>
            <ImportedSectionAFamLiaAlitas />
            <section className={isMobile ? "relative \x70y-24" : "relative h-[300vh]"} id="delivery">
              <div className={isMobile ? "" : "sticky top-0 flex h-screen items-center overflow-hidden pt-16"}>
                <div className="halftone pointer-events-none absolute inset-0 opacity-30" aria-hidden="true" />
                <div className={"relative \x6dx-auto grid w-full max-w-[1440px] items-center gap-10 \x70x-5 \x73m:\x70x-8 \x6cg:\x67rid-cols-12"}>
                  <div className={"\x6cg:\x63ol-span-5"}>
                    <div className={"relative \x6dx-auto grid h-[420px] w-full place-items-center \x73m:\x68-[\x3520px]"}>
                      <div className={"absolute h-72 w-72 rounded-full \x62g-alitas-red/\x330 \x62lur-[\x390px]"} aria-hidden="true" />
                      <div className={"absolute bottom-8 h-10 w-60 rounded-[50%] \x62g-black/\x380 \x62lur-2xl"} aria-hidden="true" />
                      <div className={"\x73cale-[\x30.\x382] \x73m:\x73cale-100"}>
                        <div className={"\x66loat-y"} style={{ perspective: "1400px" } as CSSProperties}>
                          <div className="relative" style={{ width: "240px", height: "300px", transformStyle: "preserve-3d", transform: "rotateX(-10deg) rotateY(-25deg)" } as CSSProperties}>
                            <div className="bag-face" style={{ width: "240px", height: "300px", left: "0px", top: "0px", transform: "translateZ(60px)" }}>
                              <div className={"relative h-full w-full \x62g-alitas-yellow"}>
                                <div className={"absolute \x69nset-x-0 top-0 h-5 \x62g-[#\x45DC400]"} style={{ backgroundImage: "repeating-linear-gradient(90deg, rgba(0, 0, 0, 0.12) 0px, rgba(0, 0, 0, 0.12) 2px, transparent 2px, transparent 10px)" } as CSSProperties} />
                                <div className="halftone-ink absolute inset-0 opacity-30" />
                                <img className="absolute left-[10%] top-12 w-[80%]" alt="" draggable="false" src="/site-assets/266ee16397469284.png" />
                                <div className={"absolute \x69nset-x-0 top-[150px] flex items-center justify-center gap-2 text-alitas-red"}>
                                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                    <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
                                    <circle cx="12" cy="12" r="4.2" />
                                    <circle cx="17.6" cy="6.4" r="1.2" fill="currentColor" stroke="none" />
                                  </svg>
                                  <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                                    <path fill="currentColor" d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                                  </svg>
                                  <span className={"\x66ont-display \x74ext-xl \x66ont-black italic"}>ALITASMZ</span>
                                </div>
                                <div className={"absolute \x69nset-x-8 top-[184px] \x62g-alitas-red \x70y-1 text-center \x66ont-display \x74ext-xl \x66ont-black italic text-white"}>DELIVERY ON</div>
                                <svg className={"absolute \x69nset-x-0 bottom-0 h-20 w-full"} viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true">
                                  <path d="M0 60 L0 30 C8 38 12 14 20 6 C24 26 32 30 36 18 C42 34 50 38 54 10 C60 30 68 34 74 16 C78 32 88 38 100 22 L100 60 Z" fill="#E6261F" />
                                </svg>
                              </div>
                            </div>
                            <div className="bag-face" style={{ width: "240px", height: "300px", left: "0px", top: "0px", transform: "rotateY(180deg) translateZ(60px)" }}>
                              <div className={"relative h-full w-full \x62g-alitas-yellow"}>
                                <div className={"absolute \x69nset-x-0 top-0 h-5 \x62g-[#\x45DC400]"} style={{ backgroundImage: "repeating-linear-gradient(90deg, rgba(0, 0, 0, 0.12) 0px, rgba(0, 0, 0, 0.12) 2px, transparent 2px, transparent 10px)" } as CSSProperties} />
                                <div className="halftone-ink absolute inset-0 opacity-30" />
                                <img className="absolute left-[10%] top-12 w-[80%]" alt="" draggable="false" src="/site-assets/266ee16397469284.png" />
                                <div className={"absolute \x69nset-x-0 top-[150px] flex items-center justify-center gap-2 text-alitas-red"}>
                                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                    <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
                                    <circle cx="12" cy="12" r="4.2" />
                                    <circle cx="17.6" cy="6.4" r="1.2" fill="currentColor" stroke="none" />
                                  </svg>
                                  <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                                    <path fill="currentColor" d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                                  </svg>
                                  <span className={"\x66ont-display \x74ext-xl \x66ont-black italic"}>ALITASMZ</span>
                                </div>
                                <div className={"absolute \x69nset-x-8 top-[184px] \x62g-alitas-red \x70y-1 text-center \x66ont-display \x74ext-xl \x66ont-black italic text-white"}>DELIVERY ON</div>
                                <svg className={"absolute \x69nset-x-0 bottom-0 h-20 w-full"} viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true">
                                  <path d="M0 60 L0 30 C8 38 12 14 20 6 C24 26 32 30 36 18 C42 34 50 38 54 10 C60 30 68 34 74 16 C78 32 88 38 100 22 L100 60 Z" fill="#E6261F" />
                                </svg>
                              </div>
                            </div>
                            <div className="bag-face" style={{ width: "120px", height: "300px", left: "60px", top: "0px", transform: "rotateY(90deg) translateZ(120px)" }}>
                              <div className={"relative h-full w-full \x62g-alitas-red"}>
                                <span className={"absolute left-1/2 top-[42%] \x2dtranslate-x-1/\x32 \x2dtranslate-y-1/\x32 \x2drotate-90 whitespace-nowrap \x66ont-display \x74ext-4xl \x66ont-black italic text-alitas-cream"}>LAS MEJORES</span>
                                <svg className={"absolute \x69nset-x-0 bottom-0 h-16 w-full"} viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true">
                                  <path d="M0 60 L0 30 C8 38 12 14 20 6 C24 26 32 30 36 18 C42 34 50 38 54 10 C60 30 68 34 74 16 C78 32 88 38 100 22 L100 60 Z" fill="#FFD400" />
                                </svg>
                              </div>
                            </div>
                            <div className="bag-face" style={{ width: "120px", height: "300px", left: "60px", top: "0px", transform: "rotateY(-90deg) translateZ(120px)" }}>
                              <div className={"relative h-full w-full \x62g-alitas-red"}>
                                <span className={"absolute left-1/2 top-[42%] \x2dtranslate-x-1/\x32 \x2dtranslate-y-1/\x32 \x2drotate-90 whitespace-nowrap \x66ont-display \x74ext-4xl \x66ont-black italic text-alitas-cream"}>LAS MEJORES</span>
                                <svg className={"absolute \x69nset-x-0 bottom-0 h-16 w-full"} viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true">
                                  <path d="M0 60 L0 30 C8 38 12 14 20 6 C24 26 32 30 36 18 C42 34 50 38 54 10 C60 30 68 34 74 16 C78 32 88 38 100 22 L100 60 Z" fill="#FFD400" />
                                </svg>
                              </div>
                            </div>
                            <div className={"bag-face \x62g-[#\x453BC00]"} style={{ width: "240px", height: "120px", left: "0px", top: "90px", transform: "rotateX(90deg) translateZ(150px)" }} />
                            <div className={"bag-face \x62g-[#\x39E1018]"} style={{ width: "240px", height: "120px", left: "0px", top: "90px", transform: "rotateX(-90deg) translateZ(150px)" }} />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className={"\x6cg:\x63ol-span-7"}>
                    <div>
                      <p className={"flex items-center gap-3 \x66ont-mono \x74ext-xs \x74racking-[\x30.\x33em] text-alitas-yellow"} style={{ opacity: "1", transform: "none" }}><svg className="h-4 w-3 text-alitas-red" viewBox="0 0 24 36" aria-hidden="true"><polygon points="15,0 2,20 11,20 7,36 22,13 13,13 18,0" fill="currentColor" /></svg>COMO PEDIR</p>
                      <h2 className={"mt-4 \x66ont-display text-[clamp(3.2rem,12vw,8.5rem)] \x66ont-black uppercase italic \x6ceading-[\x30.\x384]"}>
                        <span className="relative block w-fit max-w-full">
                          <span className="block pr-[0.06em] chrome" style={{ opacity: "1", transform: "none" }}>Delivery</span>
                          <span className={"absolute \x69nset-y-[\x310%] left-0 right-0 \x62g-alitas-red"} style={{ transform: "scaleX(0)", transformOrigin: "100% 50% 0px" } as CSSProperties} aria-hidden="true" />
                        </span>
                        <span className="relative block w-fit max-w-full">
                          <span className="block pr-[0.06em] text-alitas-yellow" style={{ opacity: "1", transform: "none" }}>ON</span>
                          <span className={"absolute \x69nset-y-[\x310%] left-0 right-0 \x62g-alitas-red"} style={{ transform: "scaleX(0)", transformOrigin: "100% 50% 0px" } as CSSProperties} aria-hidden="true" />
                        </span>
                      </h2>
                    </div>
                    <ol className={"mt-8 grid gap-3 \x73m:\x67rid-cols-2"}>
                      <li className={"relative flex gap-5 rounded-2xl \x62order p-5 transition-colors \x64uration-500 \x62order-alitas-yellow \x62g-alitas-yellow/\x310"} style={{ opacity: "1", transform: "none" }}>
                        <span className={"\x66ont-display \x74ext-5xl \x66ont-black italic \x6ceading-none transition-colors \x64uration-500 text-alitas-yellow"}>01</span>
                        <div>
                          <h3 className={"\x66ont-display \x74ext-3xl \x66ont-black uppercase italic \x6ceading-none"}>Escolhe</h3>
                          <p className={"mt-2 \x74ext-sm text-zinc-300"}>Combos, burgers, alitas, burritos — e o teu nível de picante.</p>
                        </div>
                      </li>
                      <li style={{ opacity: "1", transform: "none" }} className={isMobile ? "relative flex gap-5 rounded-2xl \x62order p-5 transition-colors \x64uration-500 \x62order-alitas-yellow \x62g-alitas-yellow/\x310" : "relative flex gap-5 rounded-2xl \x62order p-5 transition-colors \x64uration-500 \x62order-white/\x310"}>
                        <span className={isMobile ? "\x66ont-display \x74ext-5xl \x66ont-black italic \x6ceading-none transition-colors \x64uration-500 text-alitas-yellow" : "\x66ont-display \x74ext-5xl \x66ont-black italic \x6ceading-none transition-colors \x64uration-500 text-zinc-400"}>02</span>
                        <div>
                          <h3 className={"\x66ont-display \x74ext-3xl \x66ont-black uppercase italic \x6ceading-none"}>Monta o pedido</h3>
                          <p className={"mt-2 \x74ext-sm text-zinc-300"}>Adiciona ao carrinho, escolhe a loja e se é entrega ou levantamento.</p>
                        </div>
                      </li>
                      <li style={{ opacity: "1", transform: "none" }} className={isMobile ? "relative flex gap-5 rounded-2xl \x62order p-5 transition-colors \x64uration-500 \x62order-alitas-yellow \x62g-alitas-yellow/\x310" : "relative flex gap-5 rounded-2xl \x62order p-5 transition-colors \x64uration-500 \x62order-white/\x310"}>
                        <span className={isMobile ? "\x66ont-display \x74ext-5xl \x66ont-black italic \x6ceading-none transition-colors \x64uration-500 text-alitas-yellow" : "\x66ont-display \x74ext-5xl \x66ont-black italic \x6ceading-none transition-colors \x64uration-500 text-zinc-400"}>03</span>
                        <div>
                          <h3 className={"\x66ont-display \x74ext-3xl \x66ont-black uppercase italic \x6ceading-none"}>Envia no WhatsApp</h3>
                          <p className={"mt-2 \x74ext-sm text-zinc-300"}>A mensagem vai pronta e organizada para a loja certa. É só carregar em enviar.</p>
                        </div>
                      </li>
                      <li style={{ opacity: "1", transform: "none" }} className={isMobile ? "relative flex gap-5 rounded-2xl \x62order p-5 transition-colors \x64uration-500 \x62order-alitas-yellow \x62g-alitas-yellow/\x310" : "relative flex gap-5 rounded-2xl \x62order p-5 transition-colors \x64uration-500 \x62order-white/\x310"}>
                        <span className={isMobile ? "\x66ont-display \x74ext-5xl \x66ont-black italic \x6ceading-none transition-colors \x64uration-500 text-alitas-yellow" : "\x66ont-display \x74ext-5xl \x66ont-black italic \x6ceading-none transition-colors \x64uration-500 text-zinc-400"}>04</span>
                        <div>
                          <h3 className={"\x66ont-display \x74ext-3xl \x66ont-black uppercase italic \x6ceading-none"}>Recebe quente</h3>
                          <p className={"mt-2 \x74ext-sm text-zinc-300"}>A loja confirma o total e prepara tudo. Delivery ON.</p>
                        </div>
                      </li>
                    </ol>
                    <button className={"btn-fire mt-8 w-full \x73m:\x77-auto"} style={{ transform: "none" }} type="button" tabIndex={0}>Começar o pedido <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></button>
                  </div>
                </div>
              </div>
            </section>
            <ImportedSectionCertificadoHalal />
            <ImportedSectionSegueoFogo />
          </main>
          <ImportedFooter />
          <div className="pointer-events-none fixed inset-0 z-[70]" aria-hidden="true" />
          <section aria-label="Notifications alt+T" tabIndex={-1} aria-live="polite" aria-relevant="additions text" aria-atomic="false" />
        </div>
      </div>
      {menuOpen && <div data-import-panel role="dialog" aria-modal="true" aria-label="Menu principal" className="alitas-mobile-panel">
        <div className="alitas-panel-heading"><img src="/site-assets/266ee16397469284.png" alt="Alitas"/><button type="button" aria-label="Fechar menu" onClick={close}>×</button></div>
        <ul>{['Combos','Menu','Lojas','Delivery','Halal','Social'].map(label=><li key={label}><button type="button" onClick={()=>go(label.toLowerCase())}>★ {label}</button></li>)}</ul>
        <div className="alitas-panel-social">{['https://www.instagram.com/alitasmz/','https://www.instagram.com/alitas.jardim/?g=5','https://www.instagram.com/alitas_matola/?g=5','https://www.instagram.com/alitas.desserts/?g=5','https://www.facebook.com/AlitasMoz/','https://www.tiktok.com/@alitasmz','https://youtube.com/channel/UCOmOlICheZX5CnkUxJWINRA'].map((url,i)=><a key={url} href={url} target="_blank" rel="noopener noreferrer">{['@alitasmz','@alitas.jardim','@alitas_matola','@alitas.desserts','Facebook','TikTok','YouTube'][i]}</a>)}</div>
      </div>}
      {cartOpen && <ImportedCart items={items} setItems={setItems} close={close} browse={()=>go('menu')}/>}
      {!ignition && !menuOpen && !cartOpen && <div className="alitas-mobile-dock"><button type="button" onClick={()=>go('menu')}>Menu</button><button type="button" onClick={()=>setCartOpen(true)}>Pedido {Object.values(items).reduce((a,b)=>a+b,0) || ''}</button></div>}

    </PageContext.Provider>
  );
}

function ImportedHeader() {
  const {count}=useContext(PageContext);
  return (
    <header className={"fixed \x69nset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] \x64uration-500 \x62order-b \x62order-transparent \x62g-transparent"} data-site-import-scroll-header={"{\"desktop\":{\"added\":[\"border-white/10\",\"bg-asphalt/80\",\"backdrop-blur-xl\"],\"removed\":[\"border-transparent\",\"bg-transparent\"],\"threshold\":648},\"mobile\":{\"added\":[\"border-white/10\",\"bg-asphalt/80\",\"backdrop-blur-xl\"],\"removed\":[\"border-transparent\",\"bg-transparent\"],\"threshold\":633}}"}>
      <nav className={"\x6dx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 \x70x-4 \x73m:\x68-20 \x73m:\x70x-8"} aria-label="Principal">
        <button className="shrink-0" type="button" aria-label="Voltar ao início">
          <img className={"h-9 w-auto \x73m:\x68-12"} alt="Alitas — Las Mejores Alitas Picantes" src="/site-assets/266ee16397469284.png" />
        </button>
        <ul className={"hidden items-center gap-1 \x6cg:\x66lex"}>
          <li>
            <button className={"group relative \x70x-3 \x70y-2 \x66ont-display \x74ext-lg \x66ont-bold uppercase \x74racking-[\x30.\x312em] text-zinc-200 transition-colors \x68over:\x74ext-alitas-yellow \x78l:\x70x-4"} type="button">Combos<span className={"absolute \x69nset-x-3 bottom-1 h-[2px] \x6frigin-left \x73cale-x-0 \x62g-alitas-red transition-transform \x64uration-300 \x67roup-hover:\x73cale-x-100"} /></button>
          </li>
          <li>
            <button className={"group relative \x70x-3 \x70y-2 \x66ont-display \x74ext-lg \x66ont-bold uppercase \x74racking-[\x30.\x312em] text-zinc-200 transition-colors \x68over:\x74ext-alitas-yellow \x78l:\x70x-4"} type="button">Menu<span className={"absolute \x69nset-x-3 bottom-1 h-[2px] \x6frigin-left \x73cale-x-0 \x62g-alitas-red transition-transform \x64uration-300 \x67roup-hover:\x73cale-x-100"} /></button>
          </li>
          <li>
            <button className={"group relative \x70x-3 \x70y-2 \x66ont-display \x74ext-lg \x66ont-bold uppercase \x74racking-[\x30.\x312em] text-zinc-200 transition-colors \x68over:\x74ext-alitas-yellow \x78l:\x70x-4"} type="button">Lojas<span className={"absolute \x69nset-x-3 bottom-1 h-[2px] \x6frigin-left \x73cale-x-0 \x62g-alitas-red transition-transform \x64uration-300 \x67roup-hover:\x73cale-x-100"} /></button>
          </li>
          <li>
            <button className={"group relative \x70x-3 \x70y-2 \x66ont-display \x74ext-lg \x66ont-bold uppercase \x74racking-[\x30.\x312em] text-zinc-200 transition-colors \x68over:\x74ext-alitas-yellow \x78l:\x70x-4"} type="button">Delivery<span className={"absolute \x69nset-x-3 bottom-1 h-[2px] \x6frigin-left \x73cale-x-0 \x62g-alitas-red transition-transform \x64uration-300 \x67roup-hover:\x73cale-x-100"} /></button>
          </li>
          <li>
            <button className={"group relative \x70x-3 \x70y-2 \x66ont-display \x74ext-lg \x66ont-bold uppercase \x74racking-[\x30.\x312em] text-zinc-200 transition-colors \x68over:\x74ext-alitas-yellow \x78l:\x70x-4"} type="button">Halal<span className={"absolute \x69nset-x-3 bottom-1 h-[2px] \x6frigin-left \x73cale-x-0 \x62g-alitas-red transition-transform \x64uration-300 \x67roup-hover:\x73cale-x-100"} /></button>
          </li>
          <li>
            <button className={"group relative \x70x-3 \x70y-2 \x66ont-display \x74ext-lg \x66ont-bold uppercase \x74racking-[\x30.\x312em] text-zinc-200 transition-colors \x68over:\x74ext-alitas-yellow \x78l:\x70x-4"} type="button">Social<span className={"absolute \x69nset-x-3 bottom-1 h-[2px] \x6frigin-left \x73cale-x-0 \x62g-alitas-red transition-transform \x64uration-300 \x67roup-hover:\x73cale-x-100"} /></button>
          </li>
        </ul>
        <div className="flex items-center gap-2">
          <button className={"grid h-11 w-11 shrink-0 place-items-center rounded-full \x62order transition-colors \x62order-white/\x320 \x62g-white/\x35 text-zinc-100 \x68over:\x62order-alitas-yellow \x68over:\x74ext-alitas-yellow"} type="button" aria-pressed="false" aria-label="Ligar som" title="Som desligado">
            <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z" />
              <line x1="22" x2="16" y1="9" y2="15" />
              <line x1="16" x2="22" y1="9" y2="15" />
            </svg>
          </button>
          <button className={"relative grid h-11 w-11 place-items-center rounded-full \x62g-alitas-yellow text-asphalt transition-transform \x68over:\x73cale-105"} type="button" aria-label={`Abrir pedido (${count} itens)`}>
            <span style={{ transform: "none" }}>
              <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                <path d="M3 6h18" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
            </span>
          </button>
          <button className={"grid h-11 w-11 place-items-center rounded-full \x62order \x62order-white/\x320 text-white \x6cg:\x68idden"} type="button" aria-label="Abrir menu">
            <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 12h16" />
              <path d="M4 18h16" />
              <path d="M4 6h16" />
            </svg>
          </button>
        </div>
      </nav>
    </header>
  );
}

function ImportedSectionLasMejoresAlitasPicantes() {
  return (
    <section className={"relative overflow-hidden pb-24 pt-24 \x73m:\x70t-28 \x6cg:\x70b-16 [@media(min-width:1024px)]:[min-height:100svh]"} id="top">
      <div className="hero-spot pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="halftone pointer-events-none absolute inset-0 opacity-50 [mask-image:linear-gradient(rgb(0,0,0),rgba(0,0,0,0)_85%)]" aria-hidden="true" />
      <div className={"pointer-events-none absolute left-[53%] top-[46%] hidden h-16 w-11 text-alitas-yellow \x6cg:\x62lock"} style={{ transform: "none" }} aria-hidden="true">
        <div className={"\x66loat-y h-full w-full [rotate:0deg]"} style={{ animationDelay: "0s" } as CSSProperties}>
          <svg className={"h-full w-full \x64rop-shadow-[\x30_0_14px_rgba(\x3255,\x3212,\x30,.\x35)]"} viewBox="0 0 24 36" aria-hidden="true">
            <polygon points="15,0 2,20 11,20 7,36 22,13 13,13 18,0" fill="currentColor" />
          </svg>
        </div>
      </div>
      <div className={"pointer-events-none absolute left-[46%] top-[11%] hidden h-14 w-14 \x73m:\x62lock"} style={{ transform: "none" }} aria-hidden="true">
        <div className={"\x66loat-y h-full w-full [rotate:-20deg]"} style={{ animationDelay: "1.2s" } as CSSProperties}>
          <svg className="h-full w-full" viewBox="0 0 64 64" aria-hidden="true">
            <defs>
              <linearGradient id="chili-hot" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#FFD400" />
                <stop offset=".45" stopColor="#FF5722" />
                <stop offset="1" stopColor="#E6261F" />
              </linearGradient>
            </defs>
            <path d="M45 17c7 3 10 11 7 20-4 13-19 22-36 22-5 0-7-4-2-6 13-6 19-15 21-27 1-6 4-10 10-9z" fill="url(#chili-hot)" stroke="none" strokeWidth="3" strokeLinejoin="round" />
            <path d="M44 18c-1-5 1-9 6-12" fill="none" stroke="#16a34a" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M41 26c2 3 2 7 0 10" stroke="#FFF4DC" strokeOpacity=".75" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          </svg>
        </div>
      </div>
      <div className="pointer-events-none absolute right-[5%] top-[13%] h-10 w-10 text-alitas-red" style={{ transform: "none" }} aria-hidden="true">
        <div className={"\x66loat-y h-full w-full [rotate:0deg]"} style={{ animationDelay: "0.6s" } as CSSProperties}>
          <svg className="h-full w-full" viewBox="0 0 24 24" aria-hidden="true">
            <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
          </svg>
        </div>
      </div>
      <div className={"pointer-events-none absolute right-[40%] top-[70%] hidden h-20 w-14 text-alitas-red \x6cg:\x62lock"} style={{ transform: "none" }} aria-hidden="true">
        <div className={"\x66loat-y h-full w-full [rotate:0deg]"} style={{ animationDelay: "2s" } as CSSProperties}>
          <svg className={"h-full w-full \x64rop-shadow-[\x30_0_14px_rgba(\x3255,\x3212,\x30,.\x35)]"} viewBox="0 0 24 36" aria-hidden="true">
            <polygon points="15,0 2,20 11,20 7,36 22,13 13,13 18,0" fill="currentColor" />
          </svg>
        </div>
      </div>
      <div className={"pointer-events-none absolute left-[44%] bottom-[6%] hidden h-8 w-8 text-alitas-yellow \x6cg:\x62lock"} style={{ transform: "none" }} aria-hidden="true">
        <div className={"\x66loat-y h-full w-full [rotate:0deg]"} style={{ animationDelay: "1.6s" } as CSSProperties}>
          <svg className="h-full w-full" viewBox="0 0 24 24" aria-hidden="true">
            <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
          </svg>
        </div>
      </div>
      <div className={"pointer-events-none absolute right-[2%] bottom-[34%] hidden h-16 w-16 \x6cg:\x62lock"} style={{ transform: "none" }} aria-hidden="true">
        <div className={"\x66loat-y h-full w-full [rotate:32deg]"} style={{ animationDelay: "0.3s" } as CSSProperties}>
          <svg className="h-full w-full" viewBox="0 0 64 64" aria-hidden="true">
            <defs>
              <linearGradient id="chili-hot" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#FFD400" />
                <stop offset=".45" stopColor="#FF5722" />
                <stop offset="1" stopColor="#E6261F" />
              </linearGradient>
            </defs>
            <path d="M45 17c7 3 10 11 7 20-4 13-19 22-36 22-5 0-7-4-2-6 13-6 19-15 21-27 1-6 4-10 10-9z" fill="url(#chili-hot)" stroke="none" strokeWidth="3" strokeLinejoin="round" />
            <path d="M44 18c-1-5 1-9 6-12" fill="none" stroke="#16a34a" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M41 26c2 3 2 7 0 10" stroke="#FFF4DC" strokeOpacity=".75" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          </svg>
        </div>
      </div>
      <picture style={{ display: "contents" }}>
        <source media="(max-width: 767px)" srcSet="data:image/webp;base64,UklGRt4FAABXRUJQVlA4WAoAAAAwAAAAhQEABAUASUNDUMgBAAAAAAHIAAAAAAQwAABtbnRyUkdCIFhZWiAH4AABAAEAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAACRyWFlaAAABFAAAABRnWFlaAAABKAAAABRiWFlaAAABPAAAABR3dHB0AAABUAAAABRyVFJDAAABZAAAAChnVFJDAAABZAAAAChiVFJDAAABZAAAAChjcHJ0AAABjAAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAAgAAAAcAHMAUgBHAEJYWVogAAAAAAAAb6IAADj1AAADkFhZWiAAAAAAAABimQAAt4UAABjaWFlaIAAAAAAAACSgAAAPhAAAts9YWVogAAAAAAAA9tYAAQAAAADTLXBhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABtbHVjAAAAAAAAAAEAAAAMZW5VUwAAACAAAAAcAEcAbwBvAGcAbABlACAASQBuAGMALgAgADIAMAAxADZBTFBIJQAAAAEHEBEREJAk/f8fRvQ/4z//+c9//vOf//znP//5z3/+85//CwAAVlA4IMIDAAAQcACdASqGAQUFPjEYjESiIaEQBAAgAwS0t3C7sI2gBPYB77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+sAAD+//gtkAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==" />
        <img className="pointer-events-none absolute inset-0 z-20 h-full w-full" style={{ width: "100%", height: "100%" }} aria-hidden="true" width="1536" height="864" src="data:image/webp;base64,UklGRp4LAABXRUJQVlA4WAoAAAAwAAAA/wUAXwMASUNDUMgBAAAAAAHIAAAAAAQwAABtbnRyUkdCIFhZWiAH4AABAAEAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAACRyWFlaAAABFAAAABRnWFlaAAABKAAAABRiWFlaAAABPAAAABR3dHB0AAABUAAAABRyVFJDAAABZAAAAChnVFJDAAABZAAAAChiVFJDAAABZAAAAChjcHJ0AAABjAAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAAgAAAAcAHMAUgBHAEJYWVogAAAAAAAAb6IAADj1AAADkFhZWiAAAAAAAABimQAAt4UAABjaWFlaIAAAAAAAACSgAAAPhAAAts9YWVogAAAAAAAA9tYAAQAAAADTLXBhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABtbHVjAAAAAAAAAAEAAAAMZW5VUwAAACAAAAAcAEcAbwBvAGcAbABlACAASQBuAGMALgAgADIAMAAxADZBTFBIRwAAAAEHEBEREJAk/f9PRvQ/4z//+c9//vOf//znP//5z3/+85///Oc///nPf/7zn//85z//+c9//vOf//znP//5z3/+85///N8EAFZQOCBgCQAAEBoBnQEqAAZgAz4xGIxEoiGhEAQAIAMEtLdwu7CNoAT2Ae+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99YAAP7/+C2QAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA" data-site-import-static-fallback="canvas" alt="" />
      </picture>
      <div className={"relative z-10 \x6dx-auto grid max-w-[1440px] grid-cols-1 items-center gap-14 \x70x-5 \x73m:\x70x-8 \x6cg:\x67rid-cols-12 \x6cg:\x67ap-8"}>
        <div className={"\x6cg:\x63ol-span-7"} style={{ transform: "none" }}>
          <div className={"mb-5 flex items-center gap-3 \x66ont-mono \x74ext-xs \x74racking-[\x30.\x33em] text-zinc-300"} style={{ opacity: "1", transform: "none" }}><svg className="h-4 w-3 text-alitas-red" viewBox="0 0 24 36" aria-hidden="true"><polygon points="15,0 2,20 11,20 7,36 22,13 13,13 18,0" fill="currentColor" /></svg> MAPUTO · MATOLA · CERTIFICADO HALAL</div>
          <h1 className={"\x66ont-display \x66ont-black uppercase italic \x6ceading-[\x30.\x384]"} aria-label="Las Mejores Alitas Picantes">
            <span className="-mb-[0.1em] block overflow-hidden pb-[0.1em]">
              <span className="block text-[clamp(2.4rem,9vw,4.8rem)] text-alitas-yellow [letter-spacing:0.04em]" style={{ transform: "none" }}>Las Mejores</span>
            </span>
            <span className="-mb-[0.1em] block overflow-hidden pb-[0.1em]">
              <span className={"block chrome-shine pr-[0.05em] text-[clamp(6rem,30vw,14rem)] not-italic \x6cg:\x74ext-[\x6din(\x316vw,\x315rem)] [filter:drop-shadow(rgb(230,38,31)_0px_3px_0px)_drop-shadow(rgb(13,12,12)_0px_6px_0px)_drop-shadow(rgba(0,0,0,0.55)_0px_18px_28px)] [letter-spacing:-0.01em]"} style={{ transform: "none" }}>Alitas</span>
            </span>
            <span className="-mb-[0.1em] block overflow-hidden pb-[0.1em]">
              <span className="block text-[clamp(3rem,13vw,7rem)] text-alitas-red" style={{ transform: "none" }}>Picantes</span>
            </span>
          </h1>
          <div style={{ opacity: "1", transform: "none" }}>
            <p className={"mt-7 \x74ext-base text-zinc-300 \x73m:\x74ext-lg [max-width:36rem]"}>Alitas, burgers, burritos e combos com fogo a sério. Escolhe, monta o teu pedido e envia direto para a loja pelo WhatsApp — <span className={"\x66ont-semibold text-white"}>Delivery ON.</span></p>
          </div>
          <div className={"mt-8 flex flex-col gap-3 \x73m:\x66lex-row [@media(min-width:640px)]:flex-wrap"} style={{ opacity: "1", transform: "none" }}>
            <button className={"btn-fire w-full \x73m:\x77-auto"} style={{ transform: "none" }} type="button" tabIndex={0}><svg className="h-5 w-4 text-alitas-yellow" viewBox="0 0 24 36" aria-hidden="true"><polygon points="15,0 2,20 11,20 7,36 22,13 13,13 18,0" fill="currentColor" /></svg> Pedir agora · Delivery ON</button>
            <button className={"btn-ghost w-full \x73m:\x77-auto [&]:justify-center"} style={{ transform: "none" }} type="button" tabIndex={0}>Ver o menu <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m7 7 10 10" /><path d="M17 7v10H7" /></svg></button>
          </div>
          <div className="mt-6" style={{ opacity: "1", transform: "none" }}>
            <button className={"group inline-flex max-w-full items-center gap-x-3 gap-y-1 rounded-full \x62order \x62order-white/\x315 \x62g-white/\x35 \x70x-4 \x70y-2.\x35 \x62ackdrop-blur transition-colors \x68over:\x62order-alitas-yellow [&]:flex-wrap [&]:text-left"} type="button">
              <span className="relative flex h-3 w-3 shrink-0">
                <span className={"absolute inline-flex h-full w-full \x61nimate-ping rounded-full \x62g-alitas-yellow opacity-75"} />
                <span className={"relative inline-flex h-3 w-3 rounded-full \x62g-alitas-yellow"} />
              </span>
              <span className={"\x66ont-display \x74ext-lg \x66ont-extrabold uppercase italic \x74racking-wide text-white"}>2 lojas abertas agora</span>
              <span className={"\x74ext-xs text-zinc-300"}>Matola · Jardim — ver lojas</span>
            </button>
          </div>
        </div>
        <div className={"\x6cg:\x63ol-span-5"} style={{ transform: "none" }}>
          <div className={"relative \x6dx-auto w-full max-w-[460px] \x6cg:\x6dax-w-[\x3500px] [perspective:1200px]"} style={{ opacity: "1", transform: "none" }}>
            <div className={"relative [&]:aspect-[4/5]"} style={{ transformStyle: "preserve-3d", transform: "none" } as CSSProperties}>
              <div className={"absolute inset-0 rounded-[2rem] \x62g-alitas-yellow"} style={{ transform: "translateZ(-70px) rotate(-7deg) scale(0.98)" }} aria-hidden="true">
                <span className={"absolute -left-2 top-1/2 \x6frigin-left \x2dtranslate-y-1/\x32 \x2drotate-90 whitespace-nowrap \x66ont-display \x74ext-2xl \x66ont-black italic \x74racking-[\x30.\x33em] text-asphalt"}>DELIVERY ON ★ DELIVERY ON</span>
              </div>
              <div className={"absolute inset-0 overflow-hidden rounded-[2rem] \x62order-[\x33px] \x62order-asphalt \x62g-[#\x35c5c5c] \x73hadow-[\x30_40px_80px_-20px_rgba(\x30,\x30,\x30,.\x38)]"}>
                <img className={"h-full w-full [&]:object-cover"} alt="Chef do Alitas, sorridente, com dois sacos amarelos de delivery Alitas" src="/site-assets/8371a834cea1f216.jpg" />
                <div className="chef-spot absolute inset-0" aria-hidden="true" />
                <div className={"absolute \x69nset-y-0 w-1/3 \x62g-gradient-to-r \x66rom-transparent \x76ia-white/\x315 \x74o-transparent"} style={{ left: "50%", transform: "translateX(-50%)" }} aria-hidden="true" />
              </div>
              <div className={"absolute -left-3 top-8 \x2drotate-6 rounded-md \x62g-alitas-red \x70x-4 \x70y-2 \x66ont-display \x74ext-2xl \x66ont-black italic text-white \x73hadow-[\x34px_4px_0_#\x30D0C0C] \x73m:\x2dleft-8"} style={{ transform: "translateZ(90px) rotate(-6deg)" }}>DELIVERY ON</div>
              <div className={"absolute bottom-5 left-5 rounded-full \x62g-asphalt/\x385 \x70x-4 \x70y-2 \x66ont-mono \x74ext-xs text-alitas-yellow \x62ackdrop-blur [letter-spacing:0.2em]"} style={{ transform: "translateZ(60px)" }}>@ALITASMZ</div>
              <div className={"absolute -bottom-8 -right-2 \x73m:\x2dright-4"} style={{ transform: "translateZ(130px)" }}>
                <div className={"relative grid h-28 w-28 place-items-center rounded-full \x62g-alitas-red text-white \x73hadow-[\x30_10px_40px_rgba(\x3230,\x338,\x331,.\x355)] \x72ing-4 \x72ing-asphalt \x73m:\x68-36 \x73m:\x77-36"}>
                  <svg className="spin-slow absolute inset-0 h-full w-full" viewBox="0 0 100 100" aria-hidden="true">
                    <defs>
                      <path id="badge-r0" d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0" />
                    </defs>
                    <text fontFamily="Barlow Condensed, sans-serif" fontSize="11" fontWeight="800" letterSpacing="1.6" fill="#FFF4DC">
                      <textPath {...({ href: "#badge-r0" } as any)}>LAS MEJORES ★ ALITAS PICANTES ★ </textPath>
                    </text>
                  </svg>
                  <svg className="h-10 w-7 text-alitas-yellow" viewBox="0 0 24 36" aria-hidden="true">
                    <polygon points="15,0 2,20 11,20 7,36 22,13 13,13 18,0" fill="currentColor" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className={"absolute bottom-6 left-1/2 hidden \x2dtranslate-x-1/\x32 flex-col items-center gap-2 \x66ont-mono \x74ext-xs \x74racking-[\x30.\x33em] text-zinc-400 \x6cg:\x66lex"} style={{ opacity: "1" }} aria-hidden="true">DESCE · O FOGO CONTINUA<span className={"relative h-10 w-px overflow-hidden \x62g-white/\x315"}><span className={"absolute \x69nset-x-0 top-0 h-1/2 \x62g-alitas-yellow"} style={{ transform: "translateY(172.648%)" }} /></span></div>
    </section>
  );
}

function ImportedSectionLasMejoresAlitasPicantes2() {
  return (
    <section className={"relative z-10 overflow-hidden \x70y-12"} aria-label="Las Mejores Alitas Picantes · Delivery ON · Maputo e Matola · Certificado Halal">
      <div className={"overflow-hidden \x2dmx-4 \x2drotate-2 \x62order-y-4 \x62order-asphalt \x62g-alitas-yellow \x70y-4 \x73m:\x70y-5"}>
        <div className="flex w-max whitespace-nowrap" style={{ transform: "translateX(-24.8645%)" }}>
          <span className="flex shrink-0 items-center">
            <span className="flex items-center">
              <span className={"\x66ont-display \x74ext-5xl \x66ont-black uppercase italic text-asphalt \x73m:\x74ext-7xl"}>Las Mejores Alitas Picantes</span>
              <svg className={"\x6dx-6 h-7 w-7 shrink-0 \x73m:\x6dx-10 \x73m:\x68-10 \x73m:\x77-10 text-alitas-red"} viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
              </svg>
            </span>
            <span className="flex items-center">
              <span className={"\x66ont-display \x74ext-5xl \x66ont-black uppercase italic text-asphalt \x73m:\x74ext-7xl"}>Delivery ON</span>
              <svg className={"\x6dx-6 h-7 w-7 shrink-0 \x73m:\x6dx-10 \x73m:\x68-10 \x73m:\x77-10 text-alitas-red"} viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
              </svg>
            </span>
            <span className="flex items-center">
              <span className={"\x66ont-display \x74ext-5xl \x66ont-black uppercase italic text-asphalt \x73m:\x74ext-7xl"}>Maputo · Matola</span>
              <svg className={"\x6dx-6 h-7 w-7 shrink-0 \x73m:\x6dx-10 \x73m:\x68-10 \x73m:\x77-10 text-alitas-red"} viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
              </svg>
            </span>
            <span className="flex items-center">
              <span className={"\x66ont-display \x74ext-5xl \x66ont-black uppercase italic text-asphalt \x73m:\x74ext-7xl"}>Certificado Halal</span>
              <svg className={"\x6dx-6 h-7 w-7 shrink-0 \x73m:\x6dx-10 \x73m:\x68-10 \x73m:\x77-10 text-alitas-red"} viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
              </svg>
            </span>
            <span className="flex items-center">
              <span className={"\x66ont-display \x74ext-5xl \x66ont-black uppercase italic text-asphalt \x73m:\x74ext-7xl"}>Txonado$</span>
              <svg className={"\x6dx-6 h-7 w-7 shrink-0 \x73m:\x6dx-10 \x73m:\x68-10 \x73m:\x77-10 text-alitas-red"} viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
              </svg>
            </span>
          </span>
          <span className="flex shrink-0 items-center" aria-hidden="true">
            <span className="flex items-center">
              <span className={"\x66ont-display \x74ext-5xl \x66ont-black uppercase italic text-asphalt \x73m:\x74ext-7xl"}>Las Mejores Alitas Picantes</span>
              <svg className={"\x6dx-6 h-7 w-7 shrink-0 \x73m:\x6dx-10 \x73m:\x68-10 \x73m:\x77-10 text-alitas-red"} viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
              </svg>
            </span>
            <span className="flex items-center">
              <span className={"\x66ont-display \x74ext-5xl \x66ont-black uppercase italic text-asphalt \x73m:\x74ext-7xl"}>Delivery ON</span>
              <svg className={"\x6dx-6 h-7 w-7 shrink-0 \x73m:\x6dx-10 \x73m:\x68-10 \x73m:\x77-10 text-alitas-red"} viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
              </svg>
            </span>
            <span className="flex items-center">
              <span className={"\x66ont-display \x74ext-5xl \x66ont-black uppercase italic text-asphalt \x73m:\x74ext-7xl"}>Maputo · Matola</span>
              <svg className={"\x6dx-6 h-7 w-7 shrink-0 \x73m:\x6dx-10 \x73m:\x68-10 \x73m:\x77-10 text-alitas-red"} viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
              </svg>
            </span>
            <span className="flex items-center">
              <span className={"\x66ont-display \x74ext-5xl \x66ont-black uppercase italic text-asphalt \x73m:\x74ext-7xl"}>Certificado Halal</span>
              <svg className={"\x6dx-6 h-7 w-7 shrink-0 \x73m:\x6dx-10 \x73m:\x68-10 \x73m:\x77-10 text-alitas-red"} viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
              </svg>
            </span>
            <span className="flex items-center">
              <span className={"\x66ont-display \x74ext-5xl \x66ont-black uppercase italic text-asphalt \x73m:\x74ext-7xl"}>Txonado$</span>
              <svg className={"\x6dx-6 h-7 w-7 shrink-0 \x73m:\x6dx-10 \x73m:\x68-10 \x73m:\x77-10 text-alitas-red"} viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
              </svg>
            </span>
          </span>
          <span className="flex shrink-0 items-center" aria-hidden="true">
            <span className="flex items-center">
              <span className={"\x66ont-display \x74ext-5xl \x66ont-black uppercase italic text-asphalt \x73m:\x74ext-7xl"}>Las Mejores Alitas Picantes</span>
              <svg className={"\x6dx-6 h-7 w-7 shrink-0 \x73m:\x6dx-10 \x73m:\x68-10 \x73m:\x77-10 text-alitas-red"} viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
              </svg>
            </span>
            <span className="flex items-center">
              <span className={"\x66ont-display \x74ext-5xl \x66ont-black uppercase italic text-asphalt \x73m:\x74ext-7xl"}>Delivery ON</span>
              <svg className={"\x6dx-6 h-7 w-7 shrink-0 \x73m:\x6dx-10 \x73m:\x68-10 \x73m:\x77-10 text-alitas-red"} viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
              </svg>
            </span>
            <span className="flex items-center">
              <span className={"\x66ont-display \x74ext-5xl \x66ont-black uppercase italic text-asphalt \x73m:\x74ext-7xl"}>Maputo · Matola</span>
              <svg className={"\x6dx-6 h-7 w-7 shrink-0 \x73m:\x6dx-10 \x73m:\x68-10 \x73m:\x77-10 text-alitas-red"} viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
              </svg>
            </span>
            <span className="flex items-center">
              <span className={"\x66ont-display \x74ext-5xl \x66ont-black uppercase italic text-asphalt \x73m:\x74ext-7xl"}>Certificado Halal</span>
              <svg className={"\x6dx-6 h-7 w-7 shrink-0 \x73m:\x6dx-10 \x73m:\x68-10 \x73m:\x77-10 text-alitas-red"} viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
              </svg>
            </span>
            <span className="flex items-center">
              <span className={"\x66ont-display \x74ext-5xl \x66ont-black uppercase italic text-asphalt \x73m:\x74ext-7xl"}>Txonado$</span>
              <svg className={"\x6dx-6 h-7 w-7 shrink-0 \x73m:\x6dx-10 \x73m:\x68-10 \x73m:\x77-10 text-alitas-red"} viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
              </svg>
            </span>
          </span>
          <span className="flex shrink-0 items-center" aria-hidden="true">
            <span className="flex items-center">
              <span className={"\x66ont-display \x74ext-5xl \x66ont-black uppercase italic text-asphalt \x73m:\x74ext-7xl"}>Las Mejores Alitas Picantes</span>
              <svg className={"\x6dx-6 h-7 w-7 shrink-0 \x73m:\x6dx-10 \x73m:\x68-10 \x73m:\x77-10 text-alitas-red"} viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
              </svg>
            </span>
            <span className="flex items-center">
              <span className={"\x66ont-display \x74ext-5xl \x66ont-black uppercase italic text-asphalt \x73m:\x74ext-7xl"}>Delivery ON</span>
              <svg className={"\x6dx-6 h-7 w-7 shrink-0 \x73m:\x6dx-10 \x73m:\x68-10 \x73m:\x77-10 text-alitas-red"} viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
              </svg>
            </span>
            <span className="flex items-center">
              <span className={"\x66ont-display \x74ext-5xl \x66ont-black uppercase italic text-asphalt \x73m:\x74ext-7xl"}>Maputo · Matola</span>
              <svg className={"\x6dx-6 h-7 w-7 shrink-0 \x73m:\x6dx-10 \x73m:\x68-10 \x73m:\x77-10 text-alitas-red"} viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
              </svg>
            </span>
            <span className="flex items-center">
              <span className={"\x66ont-display \x74ext-5xl \x66ont-black uppercase italic text-asphalt \x73m:\x74ext-7xl"}>Certificado Halal</span>
              <svg className={"\x6dx-6 h-7 w-7 shrink-0 \x73m:\x6dx-10 \x73m:\x68-10 \x73m:\x77-10 text-alitas-red"} viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
              </svg>
            </span>
            <span className="flex items-center">
              <span className={"\x66ont-display \x74ext-5xl \x66ont-black uppercase italic text-asphalt \x73m:\x74ext-7xl"}>Txonado$</span>
              <svg className={"\x6dx-6 h-7 w-7 shrink-0 \x73m:\x6dx-10 \x73m:\x68-10 \x73m:\x77-10 text-alitas-red"} viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
              </svg>
            </span>
          </span>
        </div>
      </div>
      <div className={"overflow-hidden \x2dmx-4 -mt-2 \x72otate-[\x31.\x35deg] \x62order-y \x62order-white/\x310 \x62g-asphalt-2 \x70y-3"}>
        <div className="flex w-max whitespace-nowrap" style={{ transform: "translateX(-11.6427%)" }}>
          <span className="flex shrink-0 items-center">
            <span className="flex items-center">
              <span className={"\x66ont-display \x74ext-4xl \x66ont-black uppercase italic text-zinc-200 \x73m:\x74ext-6xl"}>Las Mejores Alitas Picantes</span>
              <svg className={"\x6dx-6 h-7 w-7 shrink-0 \x73m:\x6dx-10 \x73m:\x68-10 \x73m:\x77-10 text-alitas-yellow"} viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
              </svg>
            </span>
            <span className="flex items-center">
              <span className={"\x66ont-display \x74ext-4xl \x66ont-black uppercase italic text-zinc-200 \x73m:\x74ext-6xl"}>Delivery ON</span>
              <svg className={"\x6dx-6 h-7 w-7 shrink-0 \x73m:\x6dx-10 \x73m:\x68-10 \x73m:\x77-10 text-alitas-yellow"} viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
              </svg>
            </span>
            <span className="flex items-center">
              <span className={"\x66ont-display \x74ext-4xl \x66ont-black uppercase italic text-zinc-200 \x73m:\x74ext-6xl"}>Maputo · Matola</span>
              <svg className={"\x6dx-6 h-7 w-7 shrink-0 \x73m:\x6dx-10 \x73m:\x68-10 \x73m:\x77-10 text-alitas-yellow"} viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
              </svg>
            </span>
            <span className="flex items-center">
              <span className={"\x66ont-display \x74ext-4xl \x66ont-black uppercase italic text-zinc-200 \x73m:\x74ext-6xl"}>Certificado Halal</span>
              <svg className={"\x6dx-6 h-7 w-7 shrink-0 \x73m:\x6dx-10 \x73m:\x68-10 \x73m:\x77-10 text-alitas-yellow"} viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
              </svg>
            </span>
            <span className="flex items-center">
              <span className={"\x66ont-display \x74ext-4xl \x66ont-black uppercase italic text-zinc-200 \x73m:\x74ext-6xl"}>Txonado$</span>
              <svg className={"\x6dx-6 h-7 w-7 shrink-0 \x73m:\x6dx-10 \x73m:\x68-10 \x73m:\x77-10 text-alitas-yellow"} viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
              </svg>
            </span>
          </span>
          <span className="flex shrink-0 items-center" aria-hidden="true">
            <span className="flex items-center">
              <span className={"\x66ont-display \x74ext-4xl \x66ont-black uppercase italic text-zinc-200 \x73m:\x74ext-6xl"}>Las Mejores Alitas Picantes</span>
              <svg className={"\x6dx-6 h-7 w-7 shrink-0 \x73m:\x6dx-10 \x73m:\x68-10 \x73m:\x77-10 text-alitas-yellow"} viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
              </svg>
            </span>
            <span className="flex items-center">
              <span className={"\x66ont-display \x74ext-4xl \x66ont-black uppercase italic text-zinc-200 \x73m:\x74ext-6xl"}>Delivery ON</span>
              <svg className={"\x6dx-6 h-7 w-7 shrink-0 \x73m:\x6dx-10 \x73m:\x68-10 \x73m:\x77-10 text-alitas-yellow"} viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
              </svg>
            </span>
            <span className="flex items-center">
              <span className={"\x66ont-display \x74ext-4xl \x66ont-black uppercase italic text-zinc-200 \x73m:\x74ext-6xl"}>Maputo · Matola</span>
              <svg className={"\x6dx-6 h-7 w-7 shrink-0 \x73m:\x6dx-10 \x73m:\x68-10 \x73m:\x77-10 text-alitas-yellow"} viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
              </svg>
            </span>
            <span className="flex items-center">
              <span className={"\x66ont-display \x74ext-4xl \x66ont-black uppercase italic text-zinc-200 \x73m:\x74ext-6xl"}>Certificado Halal</span>
              <svg className={"\x6dx-6 h-7 w-7 shrink-0 \x73m:\x6dx-10 \x73m:\x68-10 \x73m:\x77-10 text-alitas-yellow"} viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
              </svg>
            </span>
            <span className="flex items-center">
              <span className={"\x66ont-display \x74ext-4xl \x66ont-black uppercase italic text-zinc-200 \x73m:\x74ext-6xl"}>Txonado$</span>
              <svg className={"\x6dx-6 h-7 w-7 shrink-0 \x73m:\x6dx-10 \x73m:\x68-10 \x73m:\x77-10 text-alitas-yellow"} viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
              </svg>
            </span>
          </span>
          <span className="flex shrink-0 items-center" aria-hidden="true">
            <span className="flex items-center">
              <span className={"\x66ont-display \x74ext-4xl \x66ont-black uppercase italic text-zinc-200 \x73m:\x74ext-6xl"}>Las Mejores Alitas Picantes</span>
              <svg className={"\x6dx-6 h-7 w-7 shrink-0 \x73m:\x6dx-10 \x73m:\x68-10 \x73m:\x77-10 text-alitas-yellow"} viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
              </svg>
            </span>
            <span className="flex items-center">
              <span className={"\x66ont-display \x74ext-4xl \x66ont-black uppercase italic text-zinc-200 \x73m:\x74ext-6xl"}>Delivery ON</span>
              <svg className={"\x6dx-6 h-7 w-7 shrink-0 \x73m:\x6dx-10 \x73m:\x68-10 \x73m:\x77-10 text-alitas-yellow"} viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
              </svg>
            </span>
            <span className="flex items-center">
              <span className={"\x66ont-display \x74ext-4xl \x66ont-black uppercase italic text-zinc-200 \x73m:\x74ext-6xl"}>Maputo · Matola</span>
              <svg className={"\x6dx-6 h-7 w-7 shrink-0 \x73m:\x6dx-10 \x73m:\x68-10 \x73m:\x77-10 text-alitas-yellow"} viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
              </svg>
            </span>
            <span className="flex items-center">
              <span className={"\x66ont-display \x74ext-4xl \x66ont-black uppercase italic text-zinc-200 \x73m:\x74ext-6xl"}>Certificado Halal</span>
              <svg className={"\x6dx-6 h-7 w-7 shrink-0 \x73m:\x6dx-10 \x73m:\x68-10 \x73m:\x77-10 text-alitas-yellow"} viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
              </svg>
            </span>
            <span className="flex items-center">
              <span className={"\x66ont-display \x74ext-4xl \x66ont-black uppercase italic text-zinc-200 \x73m:\x74ext-6xl"}>Txonado$</span>
              <svg className={"\x6dx-6 h-7 w-7 shrink-0 \x73m:\x6dx-10 \x73m:\x68-10 \x73m:\x77-10 text-alitas-yellow"} viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
              </svg>
            </span>
          </span>
          <span className="flex shrink-0 items-center" aria-hidden="true">
            <span className="flex items-center">
              <span className={"\x66ont-display \x74ext-4xl \x66ont-black uppercase italic text-zinc-200 \x73m:\x74ext-6xl"}>Las Mejores Alitas Picantes</span>
              <svg className={"\x6dx-6 h-7 w-7 shrink-0 \x73m:\x6dx-10 \x73m:\x68-10 \x73m:\x77-10 text-alitas-yellow"} viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
              </svg>
            </span>
            <span className="flex items-center">
              <span className={"\x66ont-display \x74ext-4xl \x66ont-black uppercase italic text-zinc-200 \x73m:\x74ext-6xl"}>Delivery ON</span>
              <svg className={"\x6dx-6 h-7 w-7 shrink-0 \x73m:\x6dx-10 \x73m:\x68-10 \x73m:\x77-10 text-alitas-yellow"} viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
              </svg>
            </span>
            <span className="flex items-center">
              <span className={"\x66ont-display \x74ext-4xl \x66ont-black uppercase italic text-zinc-200 \x73m:\x74ext-6xl"}>Maputo · Matola</span>
              <svg className={"\x6dx-6 h-7 w-7 shrink-0 \x73m:\x6dx-10 \x73m:\x68-10 \x73m:\x77-10 text-alitas-yellow"} viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
              </svg>
            </span>
            <span className="flex items-center">
              <span className={"\x66ont-display \x74ext-4xl \x66ont-black uppercase italic text-zinc-200 \x73m:\x74ext-6xl"}>Certificado Halal</span>
              <svg className={"\x6dx-6 h-7 w-7 shrink-0 \x73m:\x6dx-10 \x73m:\x68-10 \x73m:\x77-10 text-alitas-yellow"} viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
              </svg>
            </span>
            <span className="flex items-center">
              <span className={"\x66ont-display \x74ext-4xl \x66ont-black uppercase italic text-zinc-200 \x73m:\x74ext-6xl"}>Txonado$</span>
              <svg className={"\x6dx-6 h-7 w-7 shrink-0 \x73m:\x6dx-10 \x73m:\x68-10 \x73m:\x77-10 text-alitas-yellow"} viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
              </svg>
            </span>
          </span>
        </div>
      </div>
    </section>
  );
}

function ImportedSectionCombosEmDestaque() {
  return (
    <section className="relative" id="combos" aria-label="Combos em destaque">
      <div className="alitas-combo-flow">
        <div className="alitas-combo-inner">
          <div className="alitas-combo-panels">
            <article className={"relative overflow-hidden \x62g-alitas-red h-full w-screen shrink-0"}>
              <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
                <polygon points="0,0 34,0 0,46" fill="#0D0C0C" opacity="0.9" />
                <polygon points="100,100 58,100 100,48" fill="#0D0C0C" opacity="0.9" />
                <polygon points="64,0 70,0 40,100 34,100" fill="#0D0C0C" opacity="0.18" />
              </svg>
              <div className={"relative \x6dx-auto grid h-full max-w-[1440px] items-center gap-12 \x70x-5 \x73m:\x70x-8 pt-16 [grid-template-columns:repeat(12,minmax(0px,1fr))]"}>
                <div className="[grid-column:span_6/span_6]">
                  <p className={"\x66ont-mono \x74ext-xs \x74racking-[\x30.\x33em] text-white"}>COMBO EM DESTAQUE · 01/02</p>
                  <div className="relative mt-3">
                    <h2 className={"\x66ont-display text-[clamp(3.6rem,16vw,9.5rem)] \x66ont-black uppercase italic \x6ceading-[\x30.\x382] text-alitas-cream [text-shadow:rgb(13,12,12)_3px_3px_0px,rgb(13,12,12)_6px_6px_0px,rgba(13,12,12,0.6)_9px_9px_0px]"}>
                      <span className="block">Mexican</span>
                      <span className="block">Combo</span>
                    </h2>
                  </div>
                  <ul className={"mt-7 inline-flex flex-col gap-2 rounded-2xl p-5 \x62g-alitas-cream text-asphalt"}>
                    <li className={"flex items-center gap-3 \x66ont-display \x74ext-2xl \x66ont-extrabold uppercase italic \x73m:\x74ext-3xl"}><span className={"grid h-9 w-9 shrink-0 place-items-center rounded-md not-italic \x62g-alitas-red text-white"}>1</span>Mexican Burger</li>
                    <li className={"flex items-center gap-3 \x66ont-display \x74ext-2xl \x66ont-extrabold uppercase italic \x73m:\x74ext-3xl"}><span className={"grid h-9 w-9 shrink-0 place-items-center rounded-md not-italic \x62g-alitas-red text-white"}>1</span>Mexican Burrito</li>
                    <li className={"flex items-center gap-3 \x66ont-display \x74ext-2xl \x66ont-extrabold uppercase italic \x73m:\x74ext-3xl"}><span className={"grid h-9 w-9 shrink-0 place-items-center rounded-md not-italic \x62g-alitas-red text-white"}>2</span>Coca-Cola<span className={"\x74ext-sm \x66ont-bold"}>bombinha</span></li>
                  </ul>
                  <div className={"mt-7 flex items-center gap-4 [&]:flex-wrap"}>
                    <div className={"inline-flex items-baseline gap-2 rounded-2xl \x70x-6 \x70y-2 \x66ont-display \x66ont-black italic \x62g-asphalt text-alitas-cream"}>
                      <span className={"\x74ext-6xl tabular-nums \x73m:\x74ext-7xl"}>990</span>
                      <span className={"\x74ext-3xl text-alitas-yellow"}>MT</span>
                    </div>
                    <button className={"btn-dark [&]:justify-center"} style={{ transform: "none" }} type="button" tabIndex={0}><svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="M12 5v14" /></svg> Adicionar ao pedido</button>
                  </div>
                </div>
                <div className="[grid-column:span_6/span_6]">
                  <div className={"relative \x6dx-auto w-full [&]:aspect-square [&]:max-w-[min(560px,74vh)]"}>
                    <img className={"absolute left-[19%] top-[5%] w-[62%] rounded-2xl \x62order-4 \x62order-asphalt \x73hadow-2xl"} style={{ opacity: "1", transform: "rotate(-3deg)" }} alt="Cartaz oficial Mexican Combo" src="/site-assets/769cdee13b19ba32.jpg" />
                    <div className="pointer-events-none absolute inset-0 grid place-items-center" style={{ zIndex: "10" }}>
                      <figure className="relative w-[40%]" style={{ opacity: "0", transform: "scale(0.55) rotate(-5deg)" }}>
                        <div className={"overflow-hidden rounded-2xl \x62order-[\x33px] \x62order-asphalt \x62g-asphalt \x73hadow-[\x38px_8px_0_#\x30D0C0C]"}>
                          <img className={"w-full [&]:aspect-[4/5] [&]:object-cover"} alt="Burger (foto ilustrativa)" loading="lazy" src="/site-assets/097910556f79afd1.jpg" />
                        </div>
                        <figcaption className={"absolute left-1/2 \x2dtranslate-x-1/\x32 whitespace-nowrap rounded-md \x62g-asphalt \x70x-3 \x70y-1 \x66ont-display \x74ext-sm \x66ont-extrabold uppercase italic text-alitas-yellow \x73m:\x74ext-lg -top-4"} style={{ opacity: "0" }}>1× Mexican Burger</figcaption>
                      </figure>
                    </div>
                    <div className="pointer-events-none absolute inset-0 grid place-items-center" style={{ zIndex: "11" }}>
                      <figure className="relative w-[40%]" style={{ opacity: "0", transform: "scale(0.55)" }}>
                        <div className={"overflow-hidden rounded-2xl \x62order-[\x33px] \x62order-asphalt \x62g-asphalt \x73hadow-[\x38px_8px_0_#\x30D0C0C]"}>
                          <img className={"w-full [&]:aspect-[4/5] [&]:object-cover"} alt="Burrito (foto ilustrativa)" loading="lazy" src="/site-assets/7d0a341394fe1843.jpg" />
                        </div>
                        <figcaption className={"absolute left-1/2 \x2dtranslate-x-1/\x32 whitespace-nowrap rounded-md \x62g-asphalt \x70x-3 \x70y-1 \x66ont-display \x74ext-sm \x66ont-extrabold uppercase italic text-alitas-yellow \x73m:\x74ext-lg -top-4"} style={{ opacity: "0" }}>1× Mexican Burrito</figcaption>
                      </figure>
                    </div>
                    <div className="pointer-events-none absolute inset-0 grid place-items-center" style={{ zIndex: "12" }}>
                      <figure className="relative w-[40%]" style={{ opacity: "0", transform: "scale(0.55) rotate(5deg)" }}>
                        <div className={"overflow-hidden rounded-2xl \x62order-[\x33px] \x62order-asphalt \x62g-asphalt \x73hadow-[\x38px_8px_0_#\x30D0C0C]"}>
                          <img className={"w-full [&]:aspect-[4/5] [&]:object-cover"} alt="Coca-Cola (foto ilustrativa)" loading="lazy" src="/site-assets/3c1ccf6935235b87.jpg" />
                        </div>
                        <figcaption className={"absolute left-1/2 \x2dtranslate-x-1/\x32 whitespace-nowrap rounded-md \x62g-asphalt \x70x-3 \x70y-1 \x66ont-display \x74ext-sm \x66ont-extrabold uppercase italic text-alitas-yellow \x73m:\x74ext-lg -bottom-4"} style={{ opacity: "0" }}>2× Coca-Cola bombinha</figcaption>
                      </figure>
                    </div>
                  </div>
                </div>
              </div>
            </article>
            <article className={"relative overflow-hidden \x62g-[#\x466E7D2] h-full w-screen shrink-0"}>
              <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
                <polygon points="0,0 34,0 0,46" fill="#3B1F12" opacity="0.12" />
                <polygon points="100,100 58,100 100,48" fill="#E8590C" opacity="0.2" />
                <polygon points="64,0 70,0 40,100 34,100" fill="#3B1F12" opacity="0.06" />
              </svg>
              <div className={"relative \x6dx-auto grid h-full max-w-[1440px] items-center gap-12 \x70x-5 \x73m:\x70x-8 pt-16 [grid-template-columns:repeat(12,minmax(0px,1fr))]"}>
                <div className="[grid-column:span_6/span_6]">
                  <p className={"\x66ont-mono \x74ext-xs \x74racking-[\x30.\x33em] text-alitas-brown"}>COMBO EM DESTAQUE · 02/02</p>
                  <div className="relative mt-3">
                    <span className={"absolute -top-4 left-0 z-10 \x2drotate-12 rounded-full \x62g-alitas-yellow \x70x-4 \x70y-1 \x66ont-display \x74ext-xl \x66ont-black italic uppercase text-asphalt \x73hadow-[\x33px_3px_0_#\x456261F]"}>New</span>
                    <h2 className={"\x66ont-display text-[clamp(3.6rem,16vw,9.5rem)] \x66ont-black uppercase italic \x6ceading-[\x30.\x382] text-alitas-brown"}>
                      <span className="block">Txonado$</span>
                      <span className={"block w-fit \x2dskew-x-6 \x62g-[#\x458590C] \x70x-4 text-white [&]:normal-case"}>mini</span>
                    </h2>
                  </div>
                  <ul className={"mt-7 inline-flex flex-col gap-2 rounded-2xl p-5 \x62g-[#\x464A62A] text-alitas-brown"}>
                    <li className={"flex items-center gap-3 \x66ont-display \x74ext-2xl \x66ont-extrabold uppercase italic \x73m:\x74ext-3xl"}><span className={"grid h-9 w-9 shrink-0 place-items-center rounded-md not-italic \x62g-[#\x458590C] text-white"}>2</span>Cheese Burgers</li>
                    <li className={"flex items-center gap-3 \x66ont-display \x74ext-2xl \x66ont-extrabold uppercase italic \x73m:\x74ext-3xl"}><span className={"grid h-9 w-9 shrink-0 place-items-center rounded-md not-italic \x62g-[#\x458590C] text-white"}>2</span>Doses batata</li>
                    <li className={"flex items-center gap-3 \x66ont-display \x74ext-2xl \x66ont-extrabold uppercase italic \x73m:\x74ext-3xl"}><span className={"grid h-9 w-9 shrink-0 place-items-center rounded-md not-italic \x62g-[#\x458590C] text-white"}>2</span>Coca-Cola</li>
                  </ul>
                  <div className={"mt-7 flex items-center gap-4 [&]:flex-wrap"}>
                    <div className={"inline-flex items-baseline gap-2 rounded-2xl \x70x-6 \x70y-2 \x66ont-display \x66ont-black italic \x62g-[#\x458590C] text-white"}>
                      <span className={"\x74ext-6xl tabular-nums \x73m:\x74ext-7xl"}>700</span>
                      <span className={"\x74ext-3xl text-alitas-yellow"}>MT</span>
                    </div>
                    <button className={"btn-dark [&]:justify-center"} style={{ transform: "none" }} type="button" tabIndex={0}><svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="M12 5v14" /></svg> Adicionar ao pedido</button>
                  </div>
                </div>
                <div className="[grid-column:span_6/span_6]">
                  <div className={"relative \x6dx-auto w-full [&]:aspect-square [&]:max-w-[min(560px,74vh)]"}>
                    <img className={"absolute left-[19%] top-[5%] w-[62%] rounded-2xl \x62order-4 \x62order-asphalt \x73hadow-2xl"} style={{ opacity: "1", transform: "rotate(-3deg)" }} alt="Cartaz oficial Txonado$ mini" src="/site-assets/dc1be6b428b61379.jpg" />
                    <div className="pointer-events-none absolute inset-0 grid place-items-center" style={{ zIndex: "10" }}>
                      <figure className="relative w-[40%]" style={{ opacity: "0", transform: "scale(0.55) rotate(-5deg)" }}>
                        <div className={"overflow-hidden rounded-2xl \x62order-[\x33px] \x62order-asphalt \x62g-asphalt \x73hadow-[\x38px_8px_0_#\x30D0C0C]"}>
                          <img className={"w-full [&]:aspect-[4/5] [&]:object-cover"} alt="Cheeseburger (foto ilustrativa)" loading="lazy" src="/site-assets/cfb19edcea7c3c89.jpg" />
                        </div>
                        <figcaption className={"absolute left-1/2 \x2dtranslate-x-1/\x32 whitespace-nowrap rounded-md \x62g-asphalt \x70x-3 \x70y-1 \x66ont-display \x74ext-sm \x66ont-extrabold uppercase italic text-alitas-yellow \x73m:\x74ext-lg -top-4"} style={{ opacity: "0" }}>2× Cheese Burgers</figcaption>
                      </figure>
                    </div>
                    <div className="pointer-events-none absolute inset-0 grid place-items-center" style={{ zIndex: "11" }}>
                      <figure className="relative w-[40%]" style={{ opacity: "0", transform: "scale(0.55)" }}>
                        <div className={"overflow-hidden rounded-2xl \x62order-[\x33px] \x62order-asphalt \x62g-asphalt \x73hadow-[\x38px_8px_0_#\x30D0C0C]"}>
                          <img className={"w-full [&]:aspect-[4/5] [&]:object-cover"} alt="Batata frita (foto ilustrativa)" loading="lazy" src="/site-assets/f264f92759fd96a1.jpg" />
                        </div>
                        <figcaption className={"absolute left-1/2 \x2dtranslate-x-1/\x32 whitespace-nowrap rounded-md \x62g-asphalt \x70x-3 \x70y-1 \x66ont-display \x74ext-sm \x66ont-extrabold uppercase italic text-alitas-yellow \x73m:\x74ext-lg -top-4"} style={{ opacity: "0" }}>2× Doses batata</figcaption>
                      </figure>
                    </div>
                    <div className="pointer-events-none absolute inset-0 grid place-items-center" style={{ zIndex: "12" }}>
                      <figure className="relative w-[40%]" style={{ opacity: "0", transform: "scale(0.55) rotate(5deg)" }}>
                        <div className={"overflow-hidden rounded-2xl \x62order-[\x33px] \x62order-asphalt \x62g-asphalt \x73hadow-[\x38px_8px_0_#\x30D0C0C]"}>
                          <img className={"w-full [&]:aspect-[4/5] [&]:object-cover"} alt="Coca-Cola (foto ilustrativa)" loading="lazy" src="/site-assets/3c1ccf6935235b87.jpg" />
                        </div>
                        <figcaption className={"absolute left-1/2 \x2dtranslate-x-1/\x32 whitespace-nowrap rounded-md \x62g-asphalt \x70x-3 \x70y-1 \x66ont-display \x74ext-sm \x66ont-extrabold uppercase italic text-alitas-yellow \x73m:\x74ext-lg -bottom-4"} style={{ opacity: "0" }}>2× Coca-Cola</figcaption>
                      </figure>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          </div>
          <div className={"absolute bottom-6 left-8 right-8 z-20 flex items-center gap-4 rounded-full \x62g-asphalt/\x390 \x70x-5 \x70y-3 \x62ackdrop-blur"}>
            <span className={"\x66ont-mono \x74ext-xs text-alitas-yellow [letter-spacing:0.2em]"}>01 / 02</span>
            <div className={"h-1 flex-1 overflow-hidden rounded-full \x62g-white/\x315"}>
              <div className={"h-full rounded-full \x62g-alitas-yellow"} style={{ width: "0%" }} />
            </div>
            <span className={"\x66ont-mono \x74ext-xs text-zinc-200 [letter-spacing:0.2em]"}>CONTINUA A DESCER</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function ImportedSectionEscolheoTeuFogo() {
  const {category}=useContext(PageContext);
  return (
    <section className={"relative \x70y-24 \x73m:\x70y-32"} id="menu">
      <div className={"\x6dx-auto max-w-[1440px] \x70x-5 \x73m:\x70x-8"}>
        <div className={"flex flex-col justify-between gap-8 \x6cg:\x66lex-row \x6cg:\x69tems-end"}>
          <div>
            <p className={"flex items-center gap-3 \x66ont-mono \x74ext-xs \x74racking-[\x30.\x33em] text-alitas-yellow"} style={{ opacity: "1", transform: "none" }}><svg className="h-4 w-3 text-alitas-red" viewBox="0 0 24 36" aria-hidden="true"><polygon points="15,0 2,20 11,20 7,36 22,13 13,13 18,0" fill="currentColor" /></svg>O MENU · LAS MEJORES</p>
            <h2 className={"mt-4 \x66ont-display text-[clamp(3.2rem,12vw,8.5rem)] \x66ont-black uppercase italic \x6ceading-[\x30.\x384]"}>
              <span className="relative block w-fit max-w-full">
                <span className="block pr-[0.06em] chrome" style={{ opacity: "1", transform: "none" }}>Escolhe</span>
                <span className={"absolute \x69nset-y-[\x310%] left-0 right-0 \x62g-alitas-red"} style={{ transform: "scaleX(0)", transformOrigin: "100% 50% 0px" } as CSSProperties} aria-hidden="true" />
              </span>
              <span className="relative block w-fit max-w-full">
                <span className="block pr-[0.06em] text-alitas-yellow" style={{ opacity: "1", transform: "none" }}>o teu fogo</span>
                <span className={"absolute \x69nset-y-[\x310%] left-0 right-0 \x62g-alitas-red"} style={{ transform: "scaleX(0)", transformOrigin: "100% 50% 0px" } as CSSProperties} aria-hidden="true" />
              </span>
            </h2>
          </div>
          <div className={"\x73pace-y-3 \x74ext-sm text-zinc-300 [max-width:28rem]"}>
            <p className="flex items-center gap-2"><svg className="h-4 w-4 text-alitas-red" viewBox="0 0 24 24" aria-hidden="true"><polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" /></svg> Estrelas = nível de picante (de 1 a 5).</p>
            <p>Preços confirmados no site: combos, Picanha Burger e Mexican Burger. O resto a loja confirma no WhatsApp.</p>
          </div>
        </div>
        <div className={"no-scrollbar \x2dmx-5 mt-10 \x70x-5 \x73m:\x6dx-0 \x73m:\x70x-0 [overflow-x:auto] [scrollbar-width:none]"} data-lenis-prevent-horizontal="true">
          <div className="flex w-max gap-2" role="tablist" aria-label="Categorias do menu">
            <button className={"relative h-12 whitespace-nowrap rounded-full \x70x-5 \x66ont-display \x74ext-lg \x66ont-extrabold uppercase italic \x74racking-wide transition-colors text-asphalt"} type="button" role="tab" aria-selected={category === "Tudo"}>
              <span className={"absolute inset-0 rounded-full \x62g-alitas-yellow"} style={{ opacity: "1" }} />
              <span className="relative">Tudo</span>
            </button>
            <button className={"relative h-12 whitespace-nowrap rounded-full \x70x-5 \x66ont-display \x74ext-lg \x66ont-extrabold uppercase italic \x74racking-wide transition-colors text-zinc-200 \x68over:\x74ext-alitas-yellow"} type="button" role="tab" aria-selected={category === "Combos"}>
              <span className={"absolute inset-0 rounded-full \x62order \x62order-white/\x315"} aria-hidden="true" />
              <span className="relative">Combos</span>
            </button>
            <button className={"relative h-12 whitespace-nowrap rounded-full \x70x-5 \x66ont-display \x74ext-lg \x66ont-extrabold uppercase italic \x74racking-wide transition-colors text-zinc-200 \x68over:\x74ext-alitas-yellow"} type="button" role="tab" aria-selected={category === "Burgers"}>
              <span className={"absolute inset-0 rounded-full \x62order \x62order-white/\x315"} aria-hidden="true" />
              <span className="relative">Burgers</span>
            </button>
            <button className={"relative h-12 whitespace-nowrap rounded-full \x70x-5 \x66ont-display \x74ext-lg \x66ont-extrabold uppercase italic \x74racking-wide transition-colors text-zinc-200 \x68over:\x74ext-alitas-yellow"} type="button" role="tab" aria-selected={category === "Alitas"}>
              <span className={"absolute inset-0 rounded-full \x62order \x62order-white/\x315"} aria-hidden="true" />
              <span className="relative">Alitas</span>
            </button>
            <button className={"relative h-12 whitespace-nowrap rounded-full \x70x-5 \x66ont-display \x74ext-lg \x66ont-extrabold uppercase italic \x74racking-wide transition-colors text-zinc-200 \x68over:\x74ext-alitas-yellow"} type="button" role="tab" aria-selected={category === "Burritos & Tacos"}>
              <span className={"absolute inset-0 rounded-full \x62order \x62order-white/\x315"} aria-hidden="true" />
              <span className="relative">Burritos &amp; Tacos</span>
            </button>
            <button className={"relative h-12 whitespace-nowrap rounded-full \x70x-5 \x66ont-display \x74ext-lg \x66ont-extrabold uppercase italic \x74racking-wide transition-colors text-zinc-200 \x68over:\x74ext-alitas-yellow"} type="button" role="tab" aria-selected={category === "Twister"}>
              <span className={"absolute inset-0 rounded-full \x62order \x62order-white/\x315"} aria-hidden="true" />
              <span className="relative">Twister</span>
            </button>
            <button className={"relative h-12 whitespace-nowrap rounded-full \x70x-5 \x66ont-display \x74ext-lg \x66ont-extrabold uppercase italic \x74racking-wide transition-colors text-zinc-200 \x68over:\x74ext-alitas-yellow"} type="button" role="tab" aria-selected={category === "Sobremesas"}>
              <span className={"absolute inset-0 rounded-full \x62order \x62order-white/\x315"} aria-hidden="true" />
              <span className="relative">Sobremesas</span>
            </button>
            <button className={"relative h-12 whitespace-nowrap rounded-full \x70x-5 \x66ont-display \x74ext-lg \x66ont-extrabold uppercase italic \x74racking-wide transition-colors text-zinc-200 \x68over:\x74ext-alitas-yellow"} type="button" role="tab" aria-selected={category === "Bebidas & Extras"}>
              <span className={"absolute inset-0 rounded-full \x62order \x62order-white/\x315"} aria-hidden="true" />
              <span className="relative">Bebidas &amp; Extras</span>
            </button>
          </div>
        </div>
        <div className={"mt-10 grid grid-cols-1 gap-6 \x73m:\x67rid-cols-2 \x6cg:\x67rid-cols-3"}>
          <article hidden={category !== "Tudo" && category !== "Combos"} className={"group relative flex flex-col overflow-hidden rounded-[1.75rem] \x62order \x62order-white/\x310 \x62g-asphalt-2 transition-colors \x64uration-300 \x68over:\x62order-alitas-yellow/\x360"} style={{ opacity: "1", transform: "none" }}>
            <div className={"relative overflow-hidden [&]:aspect-[4/3]"}>
              <img className={"h-full w-full transition-transform \x64uration-700 \x65ase-out \x67roup-hover:\x73cale-110 [&]:object-cover [object-position:center_top]"} alt="Cartaz oficial do Mexican Combo do Alitas" loading="lazy" src="/site-assets/769cdee13b19ba32.jpg" />
              <div className={"absolute inset-0 \x62g-gradient-to-t \x66rom-asphalt-2 \x76ia-transparent \x74o-transparent"} aria-hidden="true" />
              <span className={"absolute left-4 top-4 \x2drotate-6 rounded-md \x62g-alitas-yellow \x70x-3 \x70y-1 \x66ont-display \x74ext-lg \x66ont-black uppercase italic text-asphalt \x73hadow-[\x33px_3px_0_#\x456261F]"}>Hot</span>
            </div>
            <div className="flex flex-1 flex-col gap-4 p-6">
              <div>
                <p className={"\x66ont-mono \x74ext-xs uppercase text-alitas-yellow [letter-spacing:0.25em]"}>Combos</p>
                <h3 className={"mt-1 \x66ont-display \x74ext-4xl \x66ont-black uppercase italic \x6ceading-none"}>Mexican Combo</h3>
                <p className={"mt-2 \x74ext-sm text-zinc-300"}>1 Mexican Burger + 1 Mexican Burrito + 2 Coca-Cola bombinha.</p>
              </div>
              <div className="flex items-center gap-1" aria-label="Picante: 3 de 5">
                <svg className={"h-5 w-5 text-alitas-red \x64rop-shadow-[\x30_0_6px_rgba(\x3230,\x338,\x331,.\x36)]"} viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
                </svg>
                <svg className={"h-5 w-5 text-alitas-red \x64rop-shadow-[\x30_0_6px_rgba(\x3230,\x338,\x331,.\x36)]"} viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
                </svg>
                <svg className={"h-5 w-5 text-alitas-red \x64rop-shadow-[\x30_0_6px_rgba(\x3230,\x338,\x331,.\x36)]"} viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
                </svg>
                <svg className={"h-5 w-5 \x74ext-white/\x315"} viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
                </svg>
                <svg className={"h-5 w-5 \x74ext-white/\x315"} viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
                </svg>
                <span className={"ml-2 \x66ont-mono \x74ext-xs uppercase text-zinc-300 [letter-spacing:0.15em]"}>Picante</span>
              </div>
              <div className="mt-auto flex items-center justify-between gap-3 pt-2">
                <p className={"\x66ont-display \x74ext-4xl \x66ont-black italic \x6ceading-none text-alitas-yellow"}>990 <span className={"\x74ext-xl"}>MT</span></p>
                <button className={"relative inline-flex h-12 shrink-0 items-center gap-2 overflow-hidden rounded-full \x70x-5 \x66ont-display \x74ext-lg \x66ont-extrabold uppercase italic \x74racking-wide transition-colors \x62g-alitas-red text-white \x68over:\x62g-[#\x66f3b2f]"} type="button" tabIndex={0}>
                  <span className="flex items-center gap-2" style={{ opacity: "1", transform: "none" }}><svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="M12 5v14" /></svg>Adicionar</span>
                </button>
              </div>
            </div>
          </article>
          <article hidden={category !== "Tudo" && category !== "Combos"} className={"group relative flex flex-col overflow-hidden rounded-[1.75rem] \x62order \x62order-white/\x310 \x62g-asphalt-2 transition-colors \x64uration-300 \x68over:\x62order-alitas-yellow/\x360"} style={{ opacity: "1", transform: "none" }}>
            <div className={"relative overflow-hidden [&]:aspect-[4/3]"}>
              <img className={"h-full w-full transition-transform \x64uration-700 \x65ase-out \x67roup-hover:\x73cale-110 [&]:object-cover [object-position:center_top]"} alt="Cartaz oficial do Txonado$ mini do Alitas" loading="lazy" src="/site-assets/dc1be6b428b61379.jpg" />
              <div className={"absolute inset-0 \x62g-gradient-to-t \x66rom-asphalt-2 \x76ia-transparent \x74o-transparent"} aria-hidden="true" />
              <span className={"absolute left-4 top-4 \x2drotate-6 rounded-md \x62g-alitas-yellow \x70x-3 \x70y-1 \x66ont-display \x74ext-lg \x66ont-black uppercase italic text-asphalt \x73hadow-[\x33px_3px_0_#\x456261F]"}>New</span>
            </div>
            <div className="flex flex-1 flex-col gap-4 p-6">
              <div>
                <p className={"\x66ont-mono \x74ext-xs uppercase text-alitas-yellow [letter-spacing:0.25em]"}>Combos</p>
                <h3 className={"mt-1 \x66ont-display \x74ext-4xl \x66ont-black uppercase italic \x6ceading-none"}>Txonado$ mini</h3>
                <p className={"mt-2 \x74ext-sm text-zinc-300"}>2 Cheese Burgers + 2 doses de batata + 2 Coca-Cola.</p>
              </div>
              <div className="flex items-center gap-1" aria-label="Picante: 1 de 5">
                <svg className={"h-5 w-5 text-alitas-red \x64rop-shadow-[\x30_0_6px_rgba(\x3230,\x338,\x331,.\x36)]"} viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
                </svg>
                <svg className={"h-5 w-5 \x74ext-white/\x315"} viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
                </svg>
                <svg className={"h-5 w-5 \x74ext-white/\x315"} viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
                </svg>
                <svg className={"h-5 w-5 \x74ext-white/\x315"} viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
                </svg>
                <svg className={"h-5 w-5 \x74ext-white/\x315"} viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
                </svg>
                <span className={"ml-2 \x66ont-mono \x74ext-xs uppercase text-zinc-300 [letter-spacing:0.15em]"}>Suave</span>
              </div>
              <div className="mt-auto flex items-center justify-between gap-3 pt-2">
                <p className={"\x66ont-display \x74ext-4xl \x66ont-black italic \x6ceading-none text-alitas-yellow"}>700 <span className={"\x74ext-xl"}>MT</span></p>
                <button className={"relative inline-flex h-12 shrink-0 items-center gap-2 overflow-hidden rounded-full \x70x-5 \x66ont-display \x74ext-lg \x66ont-extrabold uppercase italic \x74racking-wide transition-colors \x62g-alitas-red text-white \x68over:\x62g-[#\x66f3b2f]"} type="button" tabIndex={0}>
                  <span className="flex items-center gap-2" style={{ opacity: "1", transform: "none" }}><svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="M12 5v14" /></svg>Adicionar</span>
                </button>
              </div>
            </div>
          </article>
          <article hidden={category !== "Tudo" && category !== "Burgers"} className={"group relative flex flex-col overflow-hidden rounded-[1.75rem] \x62order \x62order-white/\x310 \x62g-asphalt-2 transition-colors \x64uration-300 \x68over:\x62order-alitas-yellow/\x360"} style={{ opacity: "1", transform: "none" }}>
            <div className={"relative overflow-hidden [&]:aspect-[4/3]"}>
              <img className={"h-full w-full transition-transform \x64uration-700 \x65ase-out \x67roup-hover:\x73cale-110 [&]:object-cover"} alt="Burger alto com queijo" loading="lazy" src="/site-assets/86494018794712e1.jpg" />
              <div className={"absolute inset-0 \x62g-gradient-to-t \x66rom-asphalt-2 \x76ia-transparent \x74o-transparent"} aria-hidden="true" />
              <span className={"absolute bottom-3 right-3 rounded-full \x62g-black/\x370 \x70x-2.\x35 \x70y-1 \x74ext-xs text-zinc-200"}>Foto ilustrativa</span>
            </div>
            <div className="flex flex-1 flex-col gap-4 p-6">
              <div>
                <p className={"\x66ont-mono \x74ext-xs uppercase text-alitas-yellow [letter-spacing:0.25em]"}>Burgers</p>
                <h3 className={"mt-1 \x66ont-display \x74ext-4xl \x66ont-black uppercase italic \x6ceading-none"}>Picanha Burger</h3>
                <p className={"mt-2 \x74ext-sm text-zinc-300"}>Picanha no pão. Simples assim, forte assim.</p>
              </div>
              <div className="flex items-center gap-1" aria-label="Picante: 2 de 5">
                <svg className={"h-5 w-5 text-alitas-red \x64rop-shadow-[\x30_0_6px_rgba(\x3230,\x338,\x331,.\x36)]"} viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
                </svg>
                <svg className={"h-5 w-5 text-alitas-red \x64rop-shadow-[\x30_0_6px_rgba(\x3230,\x338,\x331,.\x36)]"} viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
                </svg>
                <svg className={"h-5 w-5 \x74ext-white/\x315"} viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
                </svg>
                <svg className={"h-5 w-5 \x74ext-white/\x315"} viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
                </svg>
                <svg className={"h-5 w-5 \x74ext-white/\x315"} viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
                </svg>
                <span className={"ml-2 \x66ont-mono \x74ext-xs uppercase text-zinc-300 [letter-spacing:0.15em]"}>Médio</span>
              </div>
              <div className="mt-auto flex items-center justify-between gap-3 pt-2">
                <p className={"\x66ont-display \x74ext-4xl \x66ont-black italic \x6ceading-none text-alitas-yellow"}>450 <span className={"\x74ext-xl"}>MT</span></p>
                <button className={"relative inline-flex h-12 shrink-0 items-center gap-2 overflow-hidden rounded-full \x70x-5 \x66ont-display \x74ext-lg \x66ont-extrabold uppercase italic \x74racking-wide transition-colors \x62g-alitas-red text-white \x68over:\x62g-[#\x66f3b2f]"} type="button" tabIndex={0}>
                  <span className="flex items-center gap-2" style={{ opacity: "1", transform: "none" }}><svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="M12 5v14" /></svg>Adicionar</span>
                </button>
              </div>
            </div>
          </article>
          <article hidden={category !== "Tudo" && category !== "Burgers"} className={"group relative flex flex-col overflow-hidden rounded-[1.75rem] \x62order \x62order-white/\x310 \x62g-asphalt-2 transition-colors \x64uration-300 \x68over:\x62order-alitas-yellow/\x360"} style={{ opacity: "1", transform: "none" }}>
            <div className={"relative overflow-hidden [&]:aspect-[4/3]"}>
              <img className={"h-full w-full transition-transform \x64uration-700 \x65ase-out \x67roup-hover:\x73cale-110 [&]:object-cover"} alt="Burger duplo com queijo derretido" loading="lazy" src="/site-assets/097910556f79afd1.jpg" />
              <div className={"absolute inset-0 \x62g-gradient-to-t \x66rom-asphalt-2 \x76ia-transparent \x74o-transparent"} aria-hidden="true" />
              <span className={"absolute bottom-3 right-3 rounded-full \x62g-black/\x370 \x70x-2.\x35 \x70y-1 \x74ext-xs text-zinc-200"}>Foto ilustrativa</span>
            </div>
            <div className="flex flex-1 flex-col gap-4 p-6">
              <div>
                <p className={"\x66ont-mono \x74ext-xs uppercase text-alitas-yellow [letter-spacing:0.25em]"}>Burgers</p>
                <h3 className={"mt-1 \x66ont-display \x74ext-4xl \x66ont-black uppercase italic \x6ceading-none"}>Mexican Burger</h3>
                <p className={"mt-2 \x74ext-sm text-zinc-300"}>A estrela do Mexican Combo, agora a solo.</p>
              </div>
              <div className="flex items-center gap-1" aria-label="Picante: 3 de 5">
                <svg className={"h-5 w-5 text-alitas-red \x64rop-shadow-[\x30_0_6px_rgba(\x3230,\x338,\x331,.\x36)]"} viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
                </svg>
                <svg className={"h-5 w-5 text-alitas-red \x64rop-shadow-[\x30_0_6px_rgba(\x3230,\x338,\x331,.\x36)]"} viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
                </svg>
                <svg className={"h-5 w-5 text-alitas-red \x64rop-shadow-[\x30_0_6px_rgba(\x3230,\x338,\x331,.\x36)]"} viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
                </svg>
                <svg className={"h-5 w-5 \x74ext-white/\x315"} viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
                </svg>
                <svg className={"h-5 w-5 \x74ext-white/\x315"} viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
                </svg>
                <span className={"ml-2 \x66ont-mono \x74ext-xs uppercase text-zinc-300 [letter-spacing:0.15em]"}>Picante</span>
              </div>
              <div className="mt-auto flex items-center justify-between gap-3 pt-2">
                <p className={"\x66ont-display \x74ext-4xl \x66ont-black italic \x6ceading-none text-alitas-yellow"}>450 <span className={"\x74ext-xl"}>MT</span></p>
                <button className={"relative inline-flex h-12 shrink-0 items-center gap-2 overflow-hidden rounded-full \x70x-5 \x66ont-display \x74ext-lg \x66ont-extrabold uppercase italic \x74racking-wide transition-colors \x62g-alitas-red text-white \x68over:\x62g-[#\x66f3b2f]"} type="button" tabIndex={0}>
                  <span className="flex items-center gap-2" style={{ opacity: "1", transform: "none" }}><svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="M12 5v14" /></svg>Adicionar</span>
                </button>
              </div>
            </div>
          </article>
          <article hidden={category !== "Tudo" && category !== "Burgers"} className={"group relative flex flex-col overflow-hidden rounded-[1.75rem] \x62order \x62order-white/\x310 \x62g-asphalt-2 transition-colors \x64uration-300 \x68over:\x62order-alitas-yellow/\x360"} style={{ opacity: "1", transform: "none" }}>
            <div className={"relative overflow-hidden [&]:aspect-[4/3]"}>
              <img className={"h-full w-full transition-transform \x64uration-700 \x65ase-out \x67roup-hover:\x73cale-110 [&]:object-cover"} alt="Cheeseburger duplo com pickles" loading="lazy" src="/site-assets/cfb19edcea7c3c89.jpg" />
              <div className={"absolute inset-0 \x62g-gradient-to-t \x66rom-asphalt-2 \x76ia-transparent \x74o-transparent"} aria-hidden="true" />
              <span className={"absolute bottom-3 right-3 rounded-full \x62g-black/\x370 \x70x-2.\x35 \x70y-1 \x74ext-xs text-zinc-200"}>Foto ilustrativa</span>
            </div>
            <div className="flex flex-1 flex-col gap-4 p-6">
              <div>
                <p className={"\x66ont-mono \x74ext-xs uppercase text-alitas-yellow [letter-spacing:0.25em]"}>Burgers</p>
                <h3 className={"mt-1 \x66ont-display \x74ext-4xl \x66ont-black uppercase italic \x6ceading-none"}>Cheese Burger</h3>
                <p className={"mt-2 \x74ext-sm text-zinc-300"}>O clássico que vem a dobrar no Txonado$ mini.</p>
              </div>
              <div className="flex items-center gap-1" aria-label="Picante: 1 de 5">
                <svg className={"h-5 w-5 text-alitas-red \x64rop-shadow-[\x30_0_6px_rgba(\x3230,\x338,\x331,.\x36)]"} viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
                </svg>
                <svg className={"h-5 w-5 \x74ext-white/\x315"} viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
                </svg>
                <svg className={"h-5 w-5 \x74ext-white/\x315"} viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
                </svg>
                <svg className={"h-5 w-5 \x74ext-white/\x315"} viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
                </svg>
                <svg className={"h-5 w-5 \x74ext-white/\x315"} viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
                </svg>
                <span className={"ml-2 \x66ont-mono \x74ext-xs uppercase text-zinc-300 [letter-spacing:0.15em]"}>Suave</span>
              </div>
              <div className="mt-auto flex items-center justify-between gap-3 pt-2">
                <p className={"rounded-full \x62order \x62order-dashed \x62order-white/\x330 \x70x-3 \x70y-1.\x35 \x66ont-mono \x74ext-xs text-zinc-300"}>[preço a confirmar]</p>
                <button className={"relative inline-flex h-12 shrink-0 items-center gap-2 overflow-hidden rounded-full \x70x-5 \x66ont-display \x74ext-lg \x66ont-extrabold uppercase italic \x74racking-wide transition-colors \x62g-alitas-red text-white \x68over:\x62g-[#\x66f3b2f]"} type="button" tabIndex={0}>
                  <span className="flex items-center gap-2" style={{ opacity: "1", transform: "none" }}><svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="M12 5v14" /></svg>Adicionar</span>
                </button>
              </div>
            </div>
          </article>
          <article hidden={category !== "Tudo" && category !== "Alitas"} className={"group relative flex flex-col overflow-hidden rounded-[1.75rem] \x62order \x62order-white/\x310 \x62g-asphalt-2 transition-colors \x64uration-300 \x68over:\x62order-alitas-yellow/\x360"} style={{ opacity: "1", transform: "none" }}>
            <div className={"relative overflow-hidden [&]:aspect-[4/3]"}>
              <img className={"h-full w-full transition-transform \x64uration-700 \x65ase-out \x67roup-hover:\x73cale-110 [&]:object-cover"} alt="Asinhas de frango picantes" loading="lazy" src="/site-assets/7fdd4bff1564ad14.jpg" />
              <div className={"absolute inset-0 \x62g-gradient-to-t \x66rom-asphalt-2 \x76ia-transparent \x74o-transparent"} aria-hidden="true" />
              <span className={"absolute bottom-3 right-3 rounded-full \x62g-black/\x370 \x70x-2.\x35 \x70y-1 \x74ext-xs text-zinc-200"}>Foto ilustrativa</span>
            </div>
            <div className="flex flex-1 flex-col gap-4 p-6">
              <div>
                <p className={"\x66ont-mono \x74ext-xs uppercase text-alitas-yellow [letter-spacing:0.25em]"}>Alitas</p>
                <h3 className={"mt-1 \x66ont-display \x74ext-4xl \x66ont-black uppercase italic \x6ceading-none"}>Alitas Picantes</h3>
                <p className={"mt-2 \x74ext-sm text-zinc-300"}>Las mejores. Picantes. Ponto final.</p>
              </div>
              <div className="flex items-center gap-1" aria-label="Picante: 5 de 5">
                <svg className={"h-5 w-5 text-alitas-red \x64rop-shadow-[\x30_0_6px_rgba(\x3230,\x338,\x331,.\x36)]"} viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
                </svg>
                <svg className={"h-5 w-5 text-alitas-red \x64rop-shadow-[\x30_0_6px_rgba(\x3230,\x338,\x331,.\x36)]"} viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
                </svg>
                <svg className={"h-5 w-5 text-alitas-red \x64rop-shadow-[\x30_0_6px_rgba(\x3230,\x338,\x331,.\x36)]"} viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
                </svg>
                <svg className={"h-5 w-5 text-alitas-red \x64rop-shadow-[\x30_0_6px_rgba(\x3230,\x338,\x331,.\x36)]"} viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
                </svg>
                <svg className={"h-5 w-5 text-alitas-red \x64rop-shadow-[\x30_0_6px_rgba(\x3230,\x338,\x331,.\x36)]"} viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
                </svg>
                <span className={"ml-2 \x66ont-mono \x74ext-xs uppercase text-zinc-300 [letter-spacing:0.15em]"}>Nível máximo</span>
              </div>
              <div className="mt-auto flex items-center justify-between gap-3 pt-2">
                <p className={"rounded-full \x62order \x62order-dashed \x62order-white/\x330 \x70x-3 \x70y-1.\x35 \x66ont-mono \x74ext-xs text-zinc-300"}>[preço a confirmar]</p>
                <button className={"relative inline-flex h-12 shrink-0 items-center gap-2 overflow-hidden rounded-full \x70x-5 \x66ont-display \x74ext-lg \x66ont-extrabold uppercase italic \x74racking-wide transition-colors \x62g-alitas-red text-white \x68over:\x62g-[#\x66f3b2f]"} type="button" tabIndex={0}>
                  <span className="flex items-center gap-2" style={{ opacity: "1", transform: "none" }}><svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="M12 5v14" /></svg>Adicionar</span>
                </button>
              </div>
            </div>
          </article>
          <article hidden={category !== "Tudo" && category !== "Burritos & Tacos"} className={"group relative flex flex-col overflow-hidden rounded-[1.75rem] \x62order \x62order-white/\x310 \x62g-asphalt-2 transition-colors \x64uration-300 \x68over:\x62order-alitas-yellow/\x360"} style={{ opacity: "1", transform: "none" }}>
            <div className={"relative overflow-hidden [&]:aspect-[4/3]"}>
              <img className={"h-full w-full transition-transform \x64uration-700 \x65ase-out \x67roup-hover:\x73cale-110 [&]:object-cover"} alt="Burrito cortado ao meio" loading="lazy" src="/site-assets/7d0a341394fe1843.jpg" />
              <div className={"absolute inset-0 \x62g-gradient-to-t \x66rom-asphalt-2 \x76ia-transparent \x74o-transparent"} aria-hidden="true" />
              <span className={"absolute bottom-3 right-3 rounded-full \x62g-black/\x370 \x70x-2.\x35 \x70y-1 \x74ext-xs text-zinc-200"}>Foto ilustrativa</span>
            </div>
            <div className="flex flex-1 flex-col gap-4 p-6">
              <div>
                <p className={"\x66ont-mono \x74ext-xs uppercase text-alitas-yellow [letter-spacing:0.25em]"}>Burritos &amp; Tacos</p>
                <h3 className={"mt-1 \x66ont-display \x74ext-4xl \x66ont-black uppercase italic \x6ceading-none"}>Mexican Burrito</h3>
                <p className={"mt-2 \x74ext-sm text-zinc-300"}>Do Mexican Combo directo para as tuas mãos.</p>
              </div>
              <div className="flex items-center gap-1" aria-label="Picante: 3 de 5">
                <svg className={"h-5 w-5 text-alitas-red \x64rop-shadow-[\x30_0_6px_rgba(\x3230,\x338,\x331,.\x36)]"} viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
                </svg>
                <svg className={"h-5 w-5 text-alitas-red \x64rop-shadow-[\x30_0_6px_rgba(\x3230,\x338,\x331,.\x36)]"} viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
                </svg>
                <svg className={"h-5 w-5 text-alitas-red \x64rop-shadow-[\x30_0_6px_rgba(\x3230,\x338,\x331,.\x36)]"} viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
                </svg>
                <svg className={"h-5 w-5 \x74ext-white/\x315"} viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
                </svg>
                <svg className={"h-5 w-5 \x74ext-white/\x315"} viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
                </svg>
                <span className={"ml-2 \x66ont-mono \x74ext-xs uppercase text-zinc-300 [letter-spacing:0.15em]"}>Picante</span>
              </div>
              <div className="mt-auto flex items-center justify-between gap-3 pt-2">
                <p className={"rounded-full \x62order \x62order-dashed \x62order-white/\x330 \x70x-3 \x70y-1.\x35 \x66ont-mono \x74ext-xs text-zinc-300"}>[preço a confirmar]</p>
                <button className={"relative inline-flex h-12 shrink-0 items-center gap-2 overflow-hidden rounded-full \x70x-5 \x66ont-display \x74ext-lg \x66ont-extrabold uppercase italic \x74racking-wide transition-colors \x62g-alitas-red text-white \x68over:\x62g-[#\x66f3b2f]"} type="button" tabIndex={0}>
                  <span className="flex items-center gap-2" style={{ opacity: "1", transform: "none" }}><svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="M12 5v14" /></svg>Adicionar</span>
                </button>
              </div>
            </div>
          </article>
          <article hidden={category !== "Tudo" && category !== "Burritos & Tacos"} className={"group relative flex flex-col overflow-hidden rounded-[1.75rem] \x62order \x62order-white/\x310 \x62g-asphalt-2 transition-colors \x64uration-300 \x68over:\x62order-alitas-yellow/\x360"} style={{ opacity: "1", transform: "none" }}>
            <div className={"relative overflow-hidden [&]:aspect-[4/3]"}>
              <img className={"h-full w-full transition-transform \x64uration-700 \x65ase-out \x67roup-hover:\x73cale-110 [&]:object-cover"} alt="Tacos com cebola e coentros" loading="lazy" src="/site-assets/bf97d3a004dcc4e3.jpg" />
              <div className={"absolute inset-0 \x62g-gradient-to-t \x66rom-asphalt-2 \x76ia-transparent \x74o-transparent"} aria-hidden="true" />
              <span className={"absolute bottom-3 right-3 rounded-full \x62g-black/\x370 \x70x-2.\x35 \x70y-1 \x74ext-xs text-zinc-200"}>Foto ilustrativa</span>
            </div>
            <div className="flex flex-1 flex-col gap-4 p-6">
              <div>
                <p className={"\x66ont-mono \x74ext-xs uppercase text-alitas-yellow [letter-spacing:0.25em]"}>Burritos &amp; Tacos</p>
                <h3 className={"mt-1 \x66ont-display \x74ext-4xl \x66ont-black uppercase italic \x6ceading-none"}>Tacos</h3>
                <p className={"mt-2 \x74ext-sm text-zinc-300"}>Toque mexicano, fogo moçambicano.</p>
              </div>
              <div className="flex items-center gap-1" aria-label="Picante: 3 de 5">
                <svg className={"h-5 w-5 text-alitas-red \x64rop-shadow-[\x30_0_6px_rgba(\x3230,\x338,\x331,.\x36)]"} viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
                </svg>
                <svg className={"h-5 w-5 text-alitas-red \x64rop-shadow-[\x30_0_6px_rgba(\x3230,\x338,\x331,.\x36)]"} viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
                </svg>
                <svg className={"h-5 w-5 text-alitas-red \x64rop-shadow-[\x30_0_6px_rgba(\x3230,\x338,\x331,.\x36)]"} viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
                </svg>
                <svg className={"h-5 w-5 \x74ext-white/\x315"} viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
                </svg>
                <svg className={"h-5 w-5 \x74ext-white/\x315"} viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
                </svg>
                <span className={"ml-2 \x66ont-mono \x74ext-xs uppercase text-zinc-300 [letter-spacing:0.15em]"}>Picante</span>
              </div>
              <div className="mt-auto flex items-center justify-between gap-3 pt-2">
                <p className={"rounded-full \x62order \x62order-dashed \x62order-white/\x330 \x70x-3 \x70y-1.\x35 \x66ont-mono \x74ext-xs text-zinc-300"}>[preço a confirmar]</p>
                <button className={"relative inline-flex h-12 shrink-0 items-center gap-2 overflow-hidden rounded-full \x70x-5 \x66ont-display \x74ext-lg \x66ont-extrabold uppercase italic \x74racking-wide transition-colors \x62g-alitas-red text-white \x68over:\x62g-[#\x66f3b2f]"} type="button" tabIndex={0}>
                  <span className="flex items-center gap-2" style={{ opacity: "1", transform: "none" }}><svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="M12 5v14" /></svg>Adicionar</span>
                </button>
              </div>
            </div>
          </article>
          <article hidden={category !== "Tudo" && category !== "Twister"} className={"group relative flex flex-col overflow-hidden rounded-[1.75rem] \x62order \x62order-white/\x310 \x62g-asphalt-2 transition-colors \x64uration-300 \x68over:\x62order-alitas-yellow/\x360"} style={{ opacity: "1", transform: "none" }}>
            <div className={"relative overflow-hidden [&]:aspect-[4/3]"}>
              <img className={"h-full w-full transition-transform \x64uration-700 \x65ase-out \x67roup-hover:\x73cale-110 [&]:object-cover"} alt="Wrap enrolado cortado ao meio" loading="lazy" src="/site-assets/443b66be735e7525.jpg" />
              <div className={"absolute inset-0 \x62g-gradient-to-t \x66rom-asphalt-2 \x76ia-transparent \x74o-transparent"} aria-hidden="true" />
              <span className={"absolute bottom-3 right-3 rounded-full \x62g-black/\x370 \x70x-2.\x35 \x70y-1 \x74ext-xs text-zinc-200"}>Foto ilustrativa</span>
            </div>
            <div className="flex flex-1 flex-col gap-4 p-6">
              <div>
                <p className={"\x66ont-mono \x74ext-xs uppercase text-alitas-yellow [letter-spacing:0.25em]"}>Twister</p>
                <h3 className={"mt-1 \x66ont-display \x74ext-4xl \x66ont-black uppercase italic \x6ceading-none"}>Twister</h3>
                <p className={"mt-2 \x74ext-sm text-zinc-300"}>Enrolado, apertado e pronto a viajar.</p>
              </div>
              <div className="flex items-center gap-1" aria-label="Picante: 2 de 5">
                <svg className={"h-5 w-5 text-alitas-red \x64rop-shadow-[\x30_0_6px_rgba(\x3230,\x338,\x331,.\x36)]"} viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
                </svg>
                <svg className={"h-5 w-5 text-alitas-red \x64rop-shadow-[\x30_0_6px_rgba(\x3230,\x338,\x331,.\x36)]"} viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
                </svg>
                <svg className={"h-5 w-5 \x74ext-white/\x315"} viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
                </svg>
                <svg className={"h-5 w-5 \x74ext-white/\x315"} viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
                </svg>
                <svg className={"h-5 w-5 \x74ext-white/\x315"} viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
                </svg>
                <span className={"ml-2 \x66ont-mono \x74ext-xs uppercase text-zinc-300 [letter-spacing:0.15em]"}>Médio</span>
              </div>
              <div className="mt-auto flex items-center justify-between gap-3 pt-2">
                <p className={"rounded-full \x62order \x62order-dashed \x62order-white/\x330 \x70x-3 \x70y-1.\x35 \x66ont-mono \x74ext-xs text-zinc-300"}>[preço a confirmar]</p>
                <button className={"relative inline-flex h-12 shrink-0 items-center gap-2 overflow-hidden rounded-full \x70x-5 \x66ont-display \x74ext-lg \x66ont-extrabold uppercase italic \x74racking-wide transition-colors \x62g-alitas-red text-white \x68over:\x62g-[#\x66f3b2f]"} type="button" tabIndex={0}>
                  <span className="flex items-center gap-2" style={{ opacity: "1", transform: "none" }}><svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="M12 5v14" /></svg>Adicionar</span>
                </button>
              </div>
            </div>
          </article>
          <article hidden={category !== "Tudo" && category !== "Sobremesas"} className={"group relative flex flex-col overflow-hidden rounded-[1.75rem] \x62order \x62order-white/\x310 \x62g-asphalt-2 transition-colors \x64uration-300 \x68over:\x62order-alitas-yellow/\x360"} style={{ opacity: "1", transform: "none" }}>
            <div className={"relative overflow-hidden [&]:aspect-[4/3]"}>
              <img className={"h-full w-full transition-transform \x64uration-700 \x65ase-out \x67roup-hover:\x73cale-110 [&]:object-cover"} alt="Brownies de chocolate" loading="lazy" src="/site-assets/5edd4b257bfdac9b.jpg" />
              <div className={"absolute inset-0 \x62g-gradient-to-t \x66rom-asphalt-2 \x76ia-transparent \x74o-transparent"} aria-hidden="true" />
              <span className={"absolute bottom-3 right-3 rounded-full \x62g-black/\x370 \x70x-2.\x35 \x70y-1 \x74ext-xs text-zinc-200"}>Foto ilustrativa</span>
            </div>
            <div className="flex flex-1 flex-col gap-4 p-6">
              <div>
                <p className={"\x66ont-mono \x74ext-xs uppercase text-alitas-yellow [letter-spacing:0.25em]"}>Sobremesas</p>
                <h3 className={"mt-1 \x66ont-display \x74ext-4xl \x66ont-black uppercase italic \x6ceading-none"}>Sobremesas Alitas Desserts</h3>
                <p className={"mt-2 \x74ext-sm text-zinc-300"}>O lado doce do fogo. Pergunta à loja o que há hoje.</p>
              </div>
              <div className="mt-auto flex items-center justify-between gap-3 pt-2">
                <p className={"rounded-full \x62order \x62order-dashed \x62order-white/\x330 \x70x-3 \x70y-1.\x35 \x66ont-mono \x74ext-xs text-zinc-300"}>[preço a confirmar]</p>
                <button className={"relative inline-flex h-12 shrink-0 items-center gap-2 overflow-hidden rounded-full \x70x-5 \x66ont-display \x74ext-lg \x66ont-extrabold uppercase italic \x74racking-wide transition-colors \x62g-alitas-red text-white \x68over:\x62g-[#\x66f3b2f]"} type="button" tabIndex={0}>
                  <span className="flex items-center gap-2" style={{ opacity: "1", transform: "none" }}><svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="M12 5v14" /></svg>Adicionar</span>
                </button>
              </div>
            </div>
          </article>
          <article hidden={category !== "Tudo" && category !== "Bebidas & Extras"} className={"group relative flex flex-col overflow-hidden rounded-[1.75rem] \x62order \x62order-white/\x310 \x62g-asphalt-2 transition-colors \x64uration-300 \x68over:\x62order-alitas-yellow/\x360"} style={{ opacity: "1", transform: "none" }}>
            <div className={"relative overflow-hidden [&]:aspect-[4/3]"}>
              <img className={"h-full w-full transition-transform \x64uration-700 \x65ase-out \x67roup-hover:\x73cale-110 [&]:object-cover"} alt="Garrafa de Coca-Cola" loading="lazy" src="/site-assets/3c1ccf6935235b87.jpg" />
              <div className={"absolute inset-0 \x62g-gradient-to-t \x66rom-asphalt-2 \x76ia-transparent \x74o-transparent"} aria-hidden="true" />
              <span className={"absolute bottom-3 right-3 rounded-full \x62g-black/\x370 \x70x-2.\x35 \x70y-1 \x74ext-xs text-zinc-200"}>Foto ilustrativa</span>
            </div>
            <div className="flex flex-1 flex-col gap-4 p-6">
              <div>
                <p className={"\x66ont-mono \x74ext-xs uppercase text-alitas-yellow [letter-spacing:0.25em]"}>Bebidas &amp; Extras</p>
                <h3 className={"mt-1 \x66ont-display \x74ext-4xl \x66ont-black uppercase italic \x6ceading-none"}>Coca-Cola bombinha</h3>
                <p className={"mt-2 \x74ext-sm text-zinc-300"}>A companheira oficial dos combos.</p>
              </div>
              <div className="mt-auto flex items-center justify-between gap-3 pt-2">
                <p className={"rounded-full \x62order \x62order-dashed \x62order-white/\x330 \x70x-3 \x70y-1.\x35 \x66ont-mono \x74ext-xs text-zinc-300"}>[preço a confirmar]</p>
                <button className={"relative inline-flex h-12 shrink-0 items-center gap-2 overflow-hidden rounded-full \x70x-5 \x66ont-display \x74ext-lg \x66ont-extrabold uppercase italic \x74racking-wide transition-colors \x62g-alitas-red text-white \x68over:\x62g-[#\x66f3b2f]"} type="button" tabIndex={0}>
                  <span className="flex items-center gap-2" style={{ opacity: "1", transform: "none" }}><svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="M12 5v14" /></svg>Adicionar</span>
                </button>
              </div>
            </div>
          </article>
          <article hidden={category !== "Tudo" && category !== "Bebidas & Extras"} className={"group relative flex flex-col overflow-hidden rounded-[1.75rem] \x62order \x62order-white/\x310 \x62g-asphalt-2 transition-colors \x64uration-300 \x68over:\x62order-alitas-yellow/\x360"} style={{ opacity: "1", transform: "none" }}>
            <div className={"relative overflow-hidden [&]:aspect-[4/3]"}>
              <img className={"h-full w-full transition-transform \x64uration-700 \x65ase-out \x67roup-hover:\x73cale-110 [&]:object-cover"} alt="Garrafa de Coca-Cola" loading="lazy" src="/site-assets/3c1ccf6935235b87.jpg" />
              <div className={"absolute inset-0 \x62g-gradient-to-t \x66rom-asphalt-2 \x76ia-transparent \x74o-transparent"} aria-hidden="true" />
              <span className={"absolute bottom-3 right-3 rounded-full \x62g-black/\x370 \x70x-2.\x35 \x70y-1 \x74ext-xs text-zinc-200"}>Foto ilustrativa</span>
            </div>
            <div className="flex flex-1 flex-col gap-4 p-6">
              <div>
                <p className={"\x66ont-mono \x74ext-xs uppercase text-alitas-yellow [letter-spacing:0.25em]"}>Bebidas &amp; Extras</p>
                <h3 className={"mt-1 \x66ont-display \x74ext-4xl \x66ont-black uppercase italic \x6ceading-none"}>Coca-Cola sem açúcar</h3>
                <p className={"mt-2 \x74ext-sm text-zinc-300"}>Todo o fogo, zero açúcar.</p>
              </div>
              <div className="mt-auto flex items-center justify-between gap-3 pt-2">
                <p className={"rounded-full \x62order \x62order-dashed \x62order-white/\x330 \x70x-3 \x70y-1.\x35 \x66ont-mono \x74ext-xs text-zinc-300"}>[preço a confirmar]</p>
                <button className={"relative inline-flex h-12 shrink-0 items-center gap-2 overflow-hidden rounded-full \x70x-5 \x66ont-display \x74ext-lg \x66ont-extrabold uppercase italic \x74racking-wide transition-colors \x62g-alitas-red text-white \x68over:\x62g-[#\x66f3b2f]"} type="button" tabIndex={0}>
                  <span className="flex items-center gap-2" style={{ opacity: "1", transform: "none" }}><svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="M12 5v14" /></svg>Adicionar</span>
                </button>
              </div>
            </div>
          </article>
          <article hidden={category !== "Tudo" && category !== "Bebidas & Extras"} className={"group relative flex flex-col overflow-hidden rounded-[1.75rem] \x62order \x62order-white/\x310 \x62g-asphalt-2 transition-colors \x64uration-300 \x68over:\x62order-alitas-yellow/\x360"} style={{ opacity: "1", transform: "none" }}>
            <div className={"relative overflow-hidden [&]:aspect-[4/3]"}>
              <img className={"h-full w-full transition-transform \x64uration-700 \x65ase-out \x67roup-hover:\x73cale-110 [&]:object-cover"} alt="Batatas fritas num cesto" loading="lazy" src="/site-assets/f264f92759fd96a1.jpg" />
              <div className={"absolute inset-0 \x62g-gradient-to-t \x66rom-asphalt-2 \x76ia-transparent \x74o-transparent"} aria-hidden="true" />
              <span className={"absolute bottom-3 right-3 rounded-full \x62g-black/\x370 \x70x-2.\x35 \x70y-1 \x74ext-xs text-zinc-200"}>Foto ilustrativa</span>
            </div>
            <div className="flex flex-1 flex-col gap-4 p-6">
              <div>
                <p className={"\x66ont-mono \x74ext-xs uppercase text-alitas-yellow [letter-spacing:0.25em]"}>Bebidas &amp; Extras</p>
                <h3 className={"mt-1 \x66ont-display \x74ext-4xl \x66ont-black uppercase italic \x6ceading-none"}>Dose de batata</h3>
                <p className={"mt-2 \x74ext-sm text-zinc-300"}>Batata frita para acompanhar tudo.</p>
              </div>
              <div className="mt-auto flex items-center justify-between gap-3 pt-2">
                <p className={"rounded-full \x62order \x62order-dashed \x62order-white/\x330 \x70x-3 \x70y-1.\x35 \x66ont-mono \x74ext-xs text-zinc-300"}>[preço a confirmar]</p>
                <button className={"relative inline-flex h-12 shrink-0 items-center gap-2 overflow-hidden rounded-full \x70x-5 \x66ont-display \x74ext-lg \x66ont-extrabold uppercase italic \x74racking-wide transition-colors \x62g-alitas-red text-white \x68over:\x62g-[#\x66f3b2f]"} type="button" tabIndex={0}>
                  <span className="flex items-center gap-2" style={{ opacity: "1", transform: "none" }}><svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="M12 5v14" /></svg>Adicionar</span>
                </button>
              </div>
            </div>
          </article>
          <a className={"halftone-ink relative flex flex-col justify-between overflow-hidden rounded-[1.75rem] \x62g-alitas-yellow p-7 text-asphalt [&]:min-h-[320px]"} style={{ opacity: "1", transform: "none" }} href="https://www.instagram.com/alitas.desserts/?g=5" rel="noopener noreferrer" target="_blank">
            <svg className={"absolute -right-8 -top-8 h-40 w-40 \x74ext-alitas-red/\x320"} viewBox="0 0 24 24" aria-hidden="true">
              <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
            </svg>
            <p className={"\x66ont-mono \x74ext-xs [letter-spacing:0.25em]"}>O LADO DOCE DO FOGO</p>
            <div>
              <h3 className={"\x66ont-display \x74ext-6xl \x66ont-black uppercase italic \x6ceading-[\x30.\x385]"}>Alitas<br />Desserts</h3>
              <p className={"mt-3 \x74ext-sm \x66ont-medium [max-width:20rem]"}>Sobremesas e novidades da casa estão no Instagram. Menu completo [a confirmar].</p>
            </div>
            <span className={"inline-flex w-fit items-center gap-2 rounded-full \x62g-asphalt \x70x-5 \x70y-3 \x66ont-display \x74ext-lg \x66ont-extrabold italic text-alitas-yellow"}><svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.6" cy="6.4" r="1.2" fill="currentColor" stroke="none" /></svg> @alitas.desserts</span>
          </a>
        </div>
      </div>
    </section>
  );
}

function ImportedSectionAFamLiaAlitas() {
  return (
    <section className={"relative \x70y-24 \x73m:\x70y-32"} id="lojas">
      <div className={"\x6dx-auto max-w-[1440px] \x70x-5 \x73m:\x70x-8"}>
        <div className={"flex flex-col justify-between gap-6 \x6cg:\x66lex-row \x6cg:\x69tems-end"}>
          <div>
            <p className={"flex items-center gap-3 \x66ont-mono \x74ext-xs \x74racking-[\x30.\x33em] text-alitas-yellow"} style={{ opacity: "1", transform: "none" }}><svg className="h-4 w-3 text-alitas-red" viewBox="0 0 24 36" aria-hidden="true"><polygon points="15,0 2,20 11,20 7,36 22,13 13,13 18,0" fill="currentColor" /></svg>ONDE ESTAMOS</p>
            <h2 className={"mt-4 \x66ont-display text-[clamp(3.2rem,12vw,8.5rem)] \x66ont-black uppercase italic \x6ceading-[\x30.\x384]"}>
              <span className="relative block w-fit max-w-full">
                <span className="block pr-[0.06em] chrome" style={{ opacity: "1", transform: "none" }}>A família</span>
                <span className={"absolute \x69nset-y-[\x310%] left-0 right-0 \x62g-alitas-red"} style={{ transform: "scaleX(0)", transformOrigin: "100% 50% 0px" } as CSSProperties} aria-hidden="true" />
              </span>
              <span className="relative block w-fit max-w-full">
                <span className="block pr-[0.06em] text-alitas-yellow" style={{ opacity: "1", transform: "none" }}>Alitas</span>
                <span className={"absolute \x69nset-y-[\x310%] left-0 right-0 \x62g-alitas-red"} style={{ transform: "scaleX(0)", transformOrigin: "100% 50% 0px" } as CSSProperties} aria-hidden="true" />
              </span>
            </h2>
          </div>
          <p className={"\x74ext-base text-zinc-300 [max-width:28rem]"}>Quatro lojas entre Maputo e Matola — e o lado doce, o Alitas Desserts. Liga, manda WhatsApp ou abre o caminho no Google Maps.</p>
        </div>
        <div className={"mt-14 grid gap-8 \x6cg:\x67rid-cols-12"}>
          <div className={"\x6cg:\x73ticky \x6cg:\x74op-28 [&]:self-start [@media(min-width:1024px)]:[grid-column:span_6/span_6]"}>
            <figure className={"relative overflow-hidden rounded-[2rem] \x62order \x62order-white/\x310 \x62g-asphalt-2"}>
              <svg className="block h-auto w-full" viewBox="0 0 600 440" role="img" aria-label="Mapa ilustrativo das lojas Alitas em Maputo e Matola">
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
                <path className="map-road [stroke-dasharray:6,10]" d="M250 40 C300 120 330 190 376 252" fill="none" stroke="#E6261F" strokeOpacity=".45" strokeWidth="2.5" />
                <path className="map-road [stroke-dasharray:6,10]" d="M40 262 C150 255 230 238 300 228 S 410 206 520 212" fill="none" stroke="#FFD400" strokeOpacity=".55" strokeWidth="3" />
                <circle r="5" fill="#FFD400">
                  <animateMotion {...({ dur: "8s", repeatCount: "indefinite", path: "M40 262 C150 255 230 238 300 228 S 410 206 520 212" } as any)} />
                </circle>
                <text x="70" y="330" fill="#cbd5e1" fontSize="40" fontWeight="900" fontStyle="italic" fontFamily="Barlow Condensed, sans-serif">MATOLA</text>
                <text x="270" y="110" fill="#cbd5e1" fontSize="40" fontWeight="900" fontStyle="italic" fontFamily="Barlow Condensed, sans-serif">MAPUTO</text>
                <text x="482" y="410" fill="#a1a1aa" fontSize="13" letterSpacing="3" fontFamily="JetBrains Mono, monospace">BAÍA</text>
                <text transform="translate(584 320) rotate(-90)" fill="#a1a1aa" fontSize="12" letterSpacing="4" fontFamily="JetBrains Mono, monospace">OCEANO ÍNDICO</text>
                <g className={"cursor-pointer \x6futline-none"} transform="translate(376 252)" role="button" tabIndex={0} aria-label="Alitas 1 — Horário a confirmar">
                  <circle className="map-ping" r="12" cy="-2" fill="#FFD400" />
                  <g transform="scale(1.25)">
                    <path d="M0 0 C-11 -13 -14 -21 -14 -28 A14 14 0 1 1 14 -28 C14 -21 11 -13 0 0 Z" fill="#FFD400" stroke="#0D0C0C" strokeWidth="2.5" />
                    <circle cy="-28" r="5" fill="#0D0C0C" />
                  </g>
                  <g transform="translate(0 -66)">
                    <rect x="-45.6" y="-15" width="91.2" height="26" rx="6" fill="#0D0C0C" stroke="#FFD400" strokeWidth="1.5" />
                    <text textAnchor="middle" y="4" fill="#FFD400" fontSize="14" fontWeight="800" fontFamily="Barlow Condensed, sans-serif" letterSpacing="1">ALITAS 1</text>
                  </g>
                </g>
                <g className={"cursor-pointer \x6futline-none"} transform="translate(428 198)" role="button" tabIndex={0} aria-label="Alitas Delivery — Horário a confirmar">
                  <circle className="map-ping" r="12" cy="-2" fill="#E6261F" />
                  <g>
                    <path d="M0 0 C-11 -13 -14 -21 -14 -28 A14 14 0 1 1 14 -28 C14 -21 11 -13 0 0 Z" fill="#E6261F" stroke="#0D0C0C" strokeWidth="2.5" />
                    <circle cy="-28" r="5" fill="#0D0C0C" />
                  </g>
                </g>
                <g className={"cursor-pointer \x6futline-none"} transform="translate(150 262)" role="button" tabIndex={0} aria-label="Alitas Matola — Aberto agora">
                  <circle className="map-ping" r="12" cy="-2" fill="#E6261F" />
                  <g>
                    <path d="M0 0 C-11 -13 -14 -21 -14 -28 A14 14 0 1 1 14 -28 C14 -21 11 -13 0 0 Z" fill="#E6261F" stroke="#0D0C0C" strokeWidth="2.5" />
                    <circle cy="-28" r="5" fill="#0D0C0C" />
                  </g>
                </g>
                <g className={"cursor-pointer \x6futline-none"} transform="translate(318 168)" role="button" tabIndex={0} aria-label="Alitas Jardim — Aberto agora">
                  <circle className="map-ping" r="12" cy="-2" fill="#E6261F" />
                  <g>
                    <path d="M0 0 C-11 -13 -14 -21 -14 -28 A14 14 0 1 1 14 -28 C14 -21 11 -13 0 0 Z" fill="#E6261F" stroke="#0D0C0C" strokeWidth="2.5" />
                    <circle cy="-28" r="5" fill="#0D0C0C" />
                  </g>
                </g>
              </svg>
              <figcaption className={"\x62order-t \x62order-white/\x310 \x70x-5 \x70y-3 \x74ext-xs text-zinc-300"}>Mapa ilustrativo — a localização exata está no botão Google Maps de cada loja.</figcaption>
            </figure>
          </div>
          <div className="grid gap-5 [@media(min-width:1024px)]:[grid-column:span_6/span_6]">
            <article className={"relative overflow-hidden rounded-[1.75rem] \x62order p-6 transition-colors \x64uration-300 \x73m:\x70-7 \x62order-alitas-yellow \x62g-asphalt-2"} style={{ opacity: "1", transform: "none" }} id="store-alitas-1">
              <span className={"absolute \x69nset-y-0 left-0 w-1.5 \x62g-alitas-yellow"} aria-hidden="true" />
              <div className={"flex items-start justify-between gap-3 [&]:flex-wrap"}>
                <div>
                  <h3 className={"\x66ont-display \x74ext-4xl \x66ont-black uppercase italic \x6ceading-none \x73m:\x74ext-5xl"}>Alitas 1</h3>
                  <p className={"mt-1 \x74ext-sm text-zinc-300"}>Loja Ronil · Maputo</p>
                </div>
                <span className={"inline-flex shrink-0 items-center gap-2 rounded-full \x70x-3 \x70y-1.\x35 \x66ont-mono \x74ext-xs \x66ont-bold uppercase \x62order \x62order-white/\x320 text-zinc-300 [letter-spacing:0.05em]"}>Horário a confirmar</span>
              </div>
              <dl className={"mt-5 grid gap-3 \x74ext-sm \x73m:\x67rid-cols-2"}>
                <div className="flex gap-2">
                  <svg className="mt-0.5 h-4 w-4 shrink-0 text-alitas-yellow" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  <dd className="text-zinc-200">[morada a confirmar]</dd>
                </div>
                <div className="flex gap-2">
                  <svg className="mt-0.5 h-4 w-4 shrink-0 text-alitas-yellow" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                  <dd className="text-zinc-200">[horário a confirmar]</dd>
                </div>
                <div className="flex gap-2">
                  <svg className="mt-0.5 h-4 w-4 shrink-0 text-alitas-yellow" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384" />
                  </svg>
                  <dd className="text-zinc-200">+258 87 012 4173</dd>
                </div>
                <div className="flex gap-2">
                  <svg className="mt-0.5 h-4 w-4 shrink-0 text-alitas-yellow" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                  </svg>
                  <dd className="text-zinc-200">+258 85 792 4173</dd>
                </div>
              </dl>
              <div className={"mt-6 flex gap-2 [&]:flex-wrap"}>
                <a className="chip-link min-h-[44px]" href="tel:+258870124173"><svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384" /></svg> Ligar</a>
                <a className="chip-link min-h-[44px]" href="https://wa.me/258857924173" rel="noopener noreferrer" target="_blank"><svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" /></svg> WhatsApp</a>
                <a className="chip-link min-h-[44px]" href="https://www.instagram.com/alitasmz/" rel="noopener noreferrer" target="_blank"><svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.6" cy="6.4" r="1.2" fill="currentColor" stroke="none" /></svg> Instagram</a>
                <a className="chip-link min-h-[44px]" href={"https://www.google.com/maps/search/?api=1&query=Alitas+Loja+Ronil+Maputo"} rel="noopener noreferrer" target="_blank"><svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polygon points="3 11 22 2 13 21 11 13 3 11" /></svg> Google Maps</a>
              </div>
            </article>
            <article className={"relative overflow-hidden rounded-[1.75rem] \x62order p-6 transition-colors \x64uration-300 \x73m:\x70-7 \x62order-white/\x310 \x62g-asphalt-2/\x360"} style={{ opacity: "1", transform: "none" }} id="store-alitas-delivery">
              <div className={"flex items-start justify-between gap-3 [&]:flex-wrap"}>
                <div>
                  <h3 className={"\x66ont-display \x74ext-4xl \x66ont-black uppercase italic \x6ceading-none \x73m:\x74ext-5xl"}>Alitas Delivery</h3>
                  <p className={"mt-1 \x74ext-sm text-zinc-300"}>Delivery · Maputo</p>
                </div>
                <span className={"inline-flex shrink-0 items-center gap-2 rounded-full \x70x-3 \x70y-1.\x35 \x66ont-mono \x74ext-xs \x66ont-bold uppercase \x62order \x62order-white/\x320 text-zinc-300 [letter-spacing:0.05em]"}>Horário a confirmar</span>
              </div>
              <dl className={"mt-5 grid gap-3 \x74ext-sm \x73m:\x67rid-cols-2"}>
                <div className="flex gap-2">
                  <svg className="mt-0.5 h-4 w-4 shrink-0 text-alitas-yellow" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  <dd className="text-zinc-200">[morada a confirmar]</dd>
                </div>
                <div className="flex gap-2">
                  <svg className="mt-0.5 h-4 w-4 shrink-0 text-alitas-yellow" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                  <dd className="text-zinc-200">[horário a confirmar]</dd>
                </div>
                <div className="flex gap-2">
                  <svg className="mt-0.5 h-4 w-4 shrink-0 text-alitas-yellow" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384" />
                  </svg>
                  <dd className="text-zinc-200">+258 86 810 4132</dd>
                </div>
                <div className="flex gap-2">
                  <svg className="mt-0.5 h-4 w-4 shrink-0 text-alitas-yellow" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                  </svg>
                  <dd className="text-zinc-200">+258 84 710 4132</dd>
                </div>
              </dl>
              <div className={"mt-6 flex gap-2 [&]:flex-wrap"}>
                <a className="chip-link min-h-[44px]" href="tel:+258868104132"><svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384" /></svg> Ligar</a>
                <a className="chip-link min-h-[44px]" href="https://wa.me/258847104132" rel="noopener noreferrer" target="_blank"><svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" /></svg> WhatsApp</a>
                <a className="chip-link min-h-[44px]" href="https://www.instagram.com/alitasmz/" rel="noopener noreferrer" target="_blank"><svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.6" cy="6.4" r="1.2" fill="currentColor" stroke="none" /></svg> Instagram</a>
                <a className="chip-link min-h-[44px]" href={"https://www.google.com/maps/search/?api=1&query=Alitas+Delivery+Maputo"} rel="noopener noreferrer" target="_blank"><svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polygon points="3 11 22 2 13 21 11 13 3 11" /></svg> Google Maps</a>
              </div>
            </article>
            <article className={"relative overflow-hidden rounded-[1.75rem] \x62order p-6 transition-colors \x64uration-300 \x73m:\x70-7 \x62order-white/\x310 \x62g-asphalt-2/\x360"} style={{ opacity: "1", transform: "none" }} id="store-alitas-matola">
              <div className={"flex items-start justify-between gap-3 [&]:flex-wrap"}>
                <div>
                  <h3 className={"\x66ont-display \x74ext-4xl \x66ont-black uppercase italic \x6ceading-none \x73m:\x74ext-5xl"}>Alitas Matola</h3>
                  <p className={"mt-1 \x74ext-sm text-zinc-300"}>Matola</p>
                </div>
                <span className={"inline-flex shrink-0 items-center gap-2 rounded-full \x70x-3 \x70y-1.\x35 \x66ont-mono \x74ext-xs \x66ont-bold uppercase \x62g-alitas-yellow text-asphalt [letter-spacing:0.05em]"}><span className={"h-2 w-2 \x61nimate-pulse rounded-full \x62g-asphalt"} />Aberto agora</span>
              </div>
              <dl className={"mt-5 grid gap-3 \x74ext-sm \x73m:\x67rid-cols-2"}>
                <div className="flex gap-2">
                  <svg className="mt-0.5 h-4 w-4 shrink-0 text-alitas-yellow" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  <dd className="text-zinc-200">Matola · localização no Google Maps</dd>
                </div>
                <div className="flex gap-2">
                  <svg className="mt-0.5 h-4 w-4 shrink-0 text-alitas-yellow" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                  <dd className="text-zinc-200">Seg–Qua 11h–21h · Qui–Dom 11h–22h</dd>
                </div>
                <div className="flex gap-2">
                  <svg className="mt-0.5 h-4 w-4 shrink-0 text-alitas-yellow" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384" />
                  </svg>
                  <dd className="text-zinc-200">+258 87 921 0408</dd>
                </div>
                <div className="flex gap-2">
                  <svg className="mt-0.5 h-4 w-4 shrink-0 text-alitas-yellow" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                  </svg>
                  <dd className="text-zinc-200">+258 84 391 0408</dd>
                </div>
              </dl>
              <div className={"mt-6 flex gap-2 [&]:flex-wrap"}>
                <a className="chip-link min-h-[44px]" href="tel:+258879210408"><svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384" /></svg> Ligar</a>
                <a className="chip-link min-h-[44px]" href="https://wa.me/258843910408" rel="noopener noreferrer" target="_blank"><svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" /></svg> WhatsApp</a>
                <a className="chip-link min-h-[44px]" href="https://www.instagram.com/alitas_matola/?g=5" rel="noopener noreferrer" target="_blank"><svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.6" cy="6.4" r="1.2" fill="currentColor" stroke="none" /></svg> Instagram</a>
                <a className="chip-link min-h-[44px]" href="https://www.google.com/maps?q=-25.962543,32.454224" rel="noopener noreferrer" target="_blank"><svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polygon points="3 11 22 2 13 21 11 13 3 11" /></svg> Google Maps</a>
              </div>
            </article>
            <article className={"relative overflow-hidden rounded-[1.75rem] \x62order p-6 transition-colors \x64uration-300 \x73m:\x70-7 \x62order-white/\x310 \x62g-asphalt-2/\x360"} style={{ opacity: "1", transform: "none" }} id="store-alitas-jardim">
              <div className={"flex items-start justify-between gap-3 [&]:flex-wrap"}>
                <div>
                  <h3 className={"\x66ont-display \x74ext-4xl \x66ont-black uppercase italic \x6ceading-none \x73m:\x74ext-5xl"}>Alitas Jardim</h3>
                  <p className={"mt-1 \x74ext-sm text-zinc-300"}>Bairro do Jardim · Maputo</p>
                </div>
                <span className={"inline-flex shrink-0 items-center gap-2 rounded-full \x70x-3 \x70y-1.\x35 \x66ont-mono \x74ext-xs \x66ont-bold uppercase \x62g-alitas-yellow text-asphalt [letter-spacing:0.05em]"}><span className={"h-2 w-2 \x61nimate-pulse rounded-full \x62g-asphalt"} />Aberto agora</span>
              </div>
              <dl className={"mt-5 grid gap-3 \x74ext-sm \x73m:\x67rid-cols-2"}>
                <div className="flex gap-2">
                  <svg className="mt-0.5 h-4 w-4 shrink-0 text-alitas-yellow" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  <dd className="text-zinc-200">Bairro do Jardim, Maputo</dd>
                </div>
                <div className="flex gap-2">
                  <svg className="mt-0.5 h-4 w-4 shrink-0 text-alitas-yellow" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                  <dd className="text-zinc-200">Todos os dias 10h–22h</dd>
                </div>
                <div className="flex gap-2">
                  <svg className="mt-0.5 h-4 w-4 shrink-0 text-alitas-yellow" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384" />
                  </svg>
                  <dd className="text-zinc-200">+258 87 291 8662</dd>
                </div>
                <div className="flex gap-2">
                  <svg className="mt-0.5 h-4 w-4 shrink-0 text-alitas-yellow" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                  </svg>
                  <dd className="text-zinc-200">+258 84 519 1537</dd>
                </div>
              </dl>
              <p className={"mt-4 inline-block \x2dskew-x-6 \x62g-alitas-red \x70x-3 \x70y-1 \x66ont-display \x74ext-lg \x66ont-extrabold uppercase italic text-white"}>Aberta desde agosto de 2025</p>
              <div className={"mt-6 flex gap-2 [&]:flex-wrap"}>
                <a className="chip-link min-h-[44px]" href="tel:+258872918662"><svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384" /></svg> Ligar</a>
                <a className="chip-link min-h-[44px]" href="https://wa.me/258845191537" rel="noopener noreferrer" target="_blank"><svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" /></svg> WhatsApp</a>
                <a className="chip-link min-h-[44px]" href="https://www.instagram.com/alitas.jardim/?g=5" rel="noopener noreferrer" target="_blank"><svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.6" cy="6.4" r="1.2" fill="currentColor" stroke="none" /></svg> Instagram</a>
                <a className="chip-link min-h-[44px]" href={"https://www.google.com/maps/search/?api=1&query=Alitas+Jardim+Maputo"} rel="noopener noreferrer" target="_blank"><svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polygon points="3 11 22 2 13 21 11 13 3 11" /></svg> Google Maps</a>
              </div>
            </article>
            <a className={"flex items-center justify-between gap-4 rounded-[1.75rem] \x62g-alitas-cream p-6 text-asphalt \x73m:\x70-7 [&]:flex-wrap"} style={{ opacity: "1", transform: "none" }} href="https://www.instagram.com/alitas.desserts/?g=5" rel="noopener noreferrer" target="_blank">
              <div>
                <p className={"\x66ont-mono \x74ext-xs text-alitas-red [letter-spacing:0.25em]"}>O LADO DOCE</p>
                <h3 className={"mt-1 \x66ont-display \x74ext-4xl \x66ont-black uppercase italic \x6ceading-none \x73m:\x74ext-5xl"}>Alitas Desserts</h3>
                <p className={"mt-2 \x74ext-sm"}>Produtos, preços e horário [a confirmar] — novidades no Instagram.</p>
              </div>
              <span className={"inline-flex items-center gap-2 rounded-full \x62g-asphalt \x70x-5 \x70y-3 \x66ont-display \x74ext-lg \x66ont-extrabold italic text-alitas-yellow"}><svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.6" cy="6.4" r="1.2" fill="currentColor" stroke="none" /></svg> @alitas.desserts</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function ImportedSectionCertificadoHalal() {
  return (
    <section className={"relative overflow-hidden \x70y-24 \x73m:\x70y-32"} id="halal">
      <div className={"\x6dx-auto grid max-w-[1440px] items-center gap-12 \x70x-5 \x73m:\x70x-8 \x6cg:\x67rid-cols-12"}>
        <div className={"flex justify-center \x6cg:\x63ol-span-5"}>
          <div className={"relative grid h-[300px] w-[300px] place-items-center \x73m:\x68-[\x3400px] \x73m:\x77-[\x3400px] [perspective:1000px]"}>
            <div className="spin-slow absolute inset-0 rounded-full [mask-image:radial-gradient(circle,_black_30%,_transparent_70%)]" style={{ background: "repeating-conic-gradient(rgba(255, 212, 0, 0.18) 0deg, rgba(255, 212, 0, 0.18) 6deg, transparent 6deg, transparent 18deg)" }} aria-hidden="true" />
            <div className={"relative h-56 w-56 overflow-hidden rounded-full \x73hadow-[\x30_0_90px_rgba(\x3255,\x3212,\x30,.\x335)] \x72ing-8 \x72ing-alitas-yellow \x73m:\x68-72 \x73m:\x77-72"} style={{ opacity: "1", transform: "none" }}>
              <img className={"h-full w-full [&]:object-cover"} alt="Selo Certificado Halal presente nos cartazes do Alitas" loading="lazy" src="/site-assets/4e090d7f39040310.png" />
              <span className="shine-sweep absolute inset-0" aria-hidden="true" />
            </div>
          </div>
        </div>
        <div className={"\x6cg:\x63ol-span-7"}>
          <div>
            <p className={"flex items-center gap-3 \x66ont-mono \x74ext-xs \x74racking-[\x30.\x33em] text-alitas-yellow"} style={{ opacity: "1", transform: "none" }}><svg className="h-4 w-3 text-alitas-red" viewBox="0 0 24 36" aria-hidden="true"><polygon points="15,0 2,20 11,20 7,36 22,13 13,13 18,0" fill="currentColor" /></svg>CONFIANÇA À MESA</p>
            <h2 className={"mt-4 \x66ont-display text-[clamp(3.2rem,12vw,8.5rem)] \x66ont-black uppercase italic \x6ceading-[\x30.\x384]"}>
              <span className="relative block w-fit max-w-full">
                <span className="block pr-[0.06em] chrome" style={{ opacity: "1", transform: "none" }}>Certificado</span>
                <span className={"absolute \x69nset-y-[\x310%] left-0 right-0 \x62g-alitas-red"} style={{ transform: "scaleX(0)", transformOrigin: "100% 50% 0px" } as CSSProperties} aria-hidden="true" />
              </span>
              <span className="relative block w-fit max-w-full">
                <span className="block pr-[0.06em] text-alitas-yellow" style={{ opacity: "1", transform: "none" }}>Halal</span>
                <span className={"absolute \x69nset-y-[\x310%] left-0 right-0 \x62g-alitas-red"} style={{ transform: "scaleX(0)", transformOrigin: "100% 50% 0px" } as CSSProperties} aria-hidden="true" />
              </span>
            </h2>
          </div>
          <p className={"mt-6 \x74ext-base text-zinc-300 \x73m:\x74ext-lg [max-width:36rem]"} style={{ opacity: "1", transform: "none" }}>O Alitas é Certificado Halal. O selo está em cada cartaz — porque confiança também se serve, e aqui serve-se quente.</p>
          <div className={"mt-8 flex gap-3 [&]:flex-wrap"}>
            <span className={"inline-flex items-center gap-2 rounded-full \x62order \x62order-white/\x315 \x70x-4 \x70y-2 \x66ont-display \x74ext-lg \x66ont-extrabold uppercase italic text-zinc-100"}><svg className="h-5 w-5 text-alitas-yellow" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" /><path d="m9 12 2 2 4-4" /></svg> Certificado Halal</span>
            <span className={"inline-flex items-center gap-2 rounded-full \x62order \x62order-white/\x315 \x70x-4 \x70y-2 \x66ont-display \x74ext-lg \x66ont-extrabold uppercase italic text-zinc-100"}><svg className="h-5 w-5 text-alitas-yellow" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" /><path d="m9 12 2 2 4-4" /></svg> Selo em cada cartaz</span>
            <span className={"inline-flex items-center gap-2 rounded-full \x62order \x62order-white/\x315 \x70x-4 \x70y-2 \x66ont-display \x74ext-lg \x66ont-extrabold uppercase italic text-zinc-100"}><svg className="h-5 w-5 text-alitas-yellow" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" /><path d="m9 12 2 2 4-4" /></svg> Maputo · Matola</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function ImportedSectionSegueoFogo() {
  return (
    <section className={"relative overflow-hidden \x70y-24 \x73m:\x70y-32"} id="social">
      <div className={"\x6dx-auto flex max-w-[1440px] flex-col justify-between gap-6 \x70x-5 \x73m:\x70x-8 \x6cg:\x66lex-row \x6cg:\x69tems-end"}>
        <div>
          <p className={"flex items-center gap-3 \x66ont-mono \x74ext-xs \x74racking-[\x30.\x33em] text-alitas-yellow"} style={{ opacity: "1", transform: "none" }}><svg className="h-4 w-3 text-alitas-red" viewBox="0 0 24 36" aria-hidden="true"><polygon points="15,0 2,20 11,20 7,36 22,13 13,13 18,0" fill="currentColor" /></svg>+47 MIL NO INSTAGRAM · @ALITASMZ</p>
          <h2 className={"mt-4 \x66ont-display text-[clamp(3.2rem,12vw,8.5rem)] \x66ont-black uppercase italic \x6ceading-[\x30.\x384]"}>
            <span className="relative block w-fit max-w-full">
              <span className="block pr-[0.06em] chrome" style={{ opacity: "1", transform: "none" }}>Segue</span>
              <span className={"absolute \x69nset-y-[\x310%] left-0 right-0 \x62g-alitas-red"} style={{ transform: "scaleX(0)", transformOrigin: "100% 50% 0px" } as CSSProperties} aria-hidden="true" />
            </span>
            <span className="relative block w-fit max-w-full">
              <span className="block pr-[0.06em] text-alitas-yellow" style={{ opacity: "1", transform: "none" }}>o fogo</span>
              <span className={"absolute \x69nset-y-[\x310%] left-0 right-0 \x62g-alitas-red"} style={{ transform: "scaleX(0)", transformOrigin: "100% 50% 0px" } as CSSProperties} aria-hidden="true" />
            </span>
          </h2>
        </div>
        <p className={"\x74ext-base text-zinc-300 [max-width:28rem]"}>Cartazes, novidades e promoções saem primeiro nas redes. Segue a conta da tua loja.</p>
      </div>
      <div className={"mt-14 \x73pace-y-4 \x2drotate-1"}>
        <div className="pause-on-hover overflow-hidden">
          <div className="marquee flex w-max" style={{ "--dur": "55s" } as CSSProperties}>
            <figure className={"w-[62vw] shrink-0 pr-4 \x73m:\x77-[\x3300px]"}>
              <div className={"overflow-hidden rounded-2xl \x62order \x62order-white/\x310 \x62g-asphalt-2 [&]:aspect-[4/5]"}>
                <img className={"h-full w-full transition-transform \x64uration-700 \x68over:\x73cale-105 [&]:object-cover"} alt="Cartaz Mexican Combo 990 MT" loading="lazy" src="/site-assets/769cdee13b19ba32.jpg" />
              </div>
            </figure>
            <figure className={"w-[62vw] shrink-0 pr-4 \x73m:\x77-[\x3300px]"}>
              <div className={"overflow-hidden rounded-2xl \x62order \x62order-white/\x310 \x62g-asphalt-2 [&]:aspect-[4/5]"}>
                <img className={"h-full w-full transition-transform \x64uration-700 \x68over:\x73cale-105 [&]:object-cover"} alt="Chef do Alitas com dois sacos de delivery" loading="lazy" src="/site-assets/8371a834cea1f216.jpg" />
              </div>
            </figure>
            <figure className={"w-[62vw] shrink-0 pr-4 \x73m:\x77-[\x3300px]"}>
              <div className={"overflow-hidden rounded-2xl \x62order \x62order-white/\x310 \x62g-asphalt-2 [&]:aspect-[4/5]"}>
                <img className={"h-full w-full transition-transform \x64uration-700 \x68over:\x73cale-105 [&]:object-cover"} alt="Asinhas picantes (foto ilustrativa)" loading="lazy" src="/site-assets/7fdd4bff1564ad14.jpg" />
              </div>
            </figure>
            <figure className={"w-[62vw] shrink-0 pr-4 \x73m:\x77-[\x3300px]"}>
              <div className={"overflow-hidden rounded-2xl \x62order \x62order-white/\x310 \x62g-asphalt-2 [&]:aspect-[4/5]"}>
                <img className={"h-full w-full transition-transform \x64uration-700 \x68over:\x73cale-105 [&]:object-cover"} alt="Cartaz Txonado$ mini 700 MT" loading="lazy" src="/site-assets/dc1be6b428b61379.jpg" />
              </div>
            </figure>
            <figure className={"w-[62vw] shrink-0 pr-4 \x73m:\x77-[\x3300px]"}>
              <div className={"overflow-hidden rounded-2xl \x62order \x62order-white/\x310 \x62g-asphalt-2 [&]:aspect-[4/5]"}>
                <img className={"h-full w-full transition-transform \x64uration-700 \x68over:\x73cale-105 [&]:object-cover"} alt="Burger (foto ilustrativa)" loading="lazy" src="/site-assets/097910556f79afd1.jpg" />
              </div>
            </figure>
            <figure className={"w-[62vw] shrink-0 pr-4 \x73m:\x77-[\x3300px]"}>
              <div className={"overflow-hidden rounded-2xl \x62order \x62order-white/\x310 \x62g-asphalt-2 [&]:aspect-[4/5]"}>
                <img className={"h-full w-full transition-transform \x64uration-700 \x68over:\x73cale-105 [&]:object-cover"} alt="Chef do Alitas a apontar para o saco Delivery ON" loading="lazy" src="/site-assets/a7b0b4fe7a8d1985.jpg" />
              </div>
            </figure>
            <figure className={"w-[62vw] shrink-0 pr-4 \x73m:\x77-[\x3300px]"} aria-hidden="true">
              <div className={"overflow-hidden rounded-2xl \x62order \x62order-white/\x310 \x62g-asphalt-2 [&]:aspect-[4/5]"}>
                <img className={"h-full w-full transition-transform \x64uration-700 \x68over:\x73cale-105 [&]:object-cover"} alt="" loading="lazy" src="/site-assets/769cdee13b19ba32.jpg" />
              </div>
            </figure>
            <figure className={"w-[62vw] shrink-0 pr-4 \x73m:\x77-[\x3300px]"} aria-hidden="true">
              <div className={"overflow-hidden rounded-2xl \x62order \x62order-white/\x310 \x62g-asphalt-2 [&]:aspect-[4/5]"}>
                <img className={"h-full w-full transition-transform \x64uration-700 \x68over:\x73cale-105 [&]:object-cover"} alt="" loading="lazy" src="/site-assets/8371a834cea1f216.jpg" />
              </div>
            </figure>
            <figure className={"w-[62vw] shrink-0 pr-4 \x73m:\x77-[\x3300px]"} aria-hidden="true">
              <div className={"overflow-hidden rounded-2xl \x62order \x62order-white/\x310 \x62g-asphalt-2 [&]:aspect-[4/5]"}>
                <img className={"h-full w-full transition-transform \x64uration-700 \x68over:\x73cale-105 [&]:object-cover"} alt="" loading="lazy" src="/site-assets/7fdd4bff1564ad14.jpg" />
              </div>
            </figure>
            <figure className={"w-[62vw] shrink-0 pr-4 \x73m:\x77-[\x3300px]"} aria-hidden="true">
              <div className={"overflow-hidden rounded-2xl \x62order \x62order-white/\x310 \x62g-asphalt-2 [&]:aspect-[4/5]"}>
                <img className={"h-full w-full transition-transform \x64uration-700 \x68over:\x73cale-105 [&]:object-cover"} alt="" loading="lazy" src="/site-assets/dc1be6b428b61379.jpg" />
              </div>
            </figure>
            <figure className={"w-[62vw] shrink-0 pr-4 \x73m:\x77-[\x3300px]"} aria-hidden="true">
              <div className={"overflow-hidden rounded-2xl \x62order \x62order-white/\x310 \x62g-asphalt-2 [&]:aspect-[4/5]"}>
                <img className={"h-full w-full transition-transform \x64uration-700 \x68over:\x73cale-105 [&]:object-cover"} alt="" loading="lazy" src="/site-assets/097910556f79afd1.jpg" />
              </div>
            </figure>
            <figure className={"w-[62vw] shrink-0 pr-4 \x73m:\x77-[\x3300px]"} aria-hidden="true">
              <div className={"overflow-hidden rounded-2xl \x62order \x62order-white/\x310 \x62g-asphalt-2 [&]:aspect-[4/5]"}>
                <img className={"h-full w-full transition-transform \x64uration-700 \x68over:\x73cale-105 [&]:object-cover"} alt="" loading="lazy" src="/site-assets/a7b0b4fe7a8d1985.jpg" />
              </div>
            </figure>
          </div>
        </div>
        <div className="pause-on-hover overflow-hidden">
          <div className="marquee flex w-max marquee-reverse" style={{ "--dur": "65s" } as CSSProperties}>
            <figure className={"w-[62vw] shrink-0 pr-4 \x73m:\x77-[\x3300px]"}>
              <div className={"overflow-hidden rounded-2xl \x62order \x62order-white/\x310 \x62g-asphalt-2 [&]:aspect-[4/5]"}>
                <img className={"h-full w-full transition-transform \x64uration-700 \x68over:\x73cale-105 [&]:object-cover"} alt="Chef do Alitas com o saco amarelo" loading="lazy" src="/site-assets/a7b0b4fe7a8d1985.jpg" />
              </div>
            </figure>
            <figure className={"w-[62vw] shrink-0 pr-4 \x73m:\x77-[\x3300px]"}>
              <div className={"overflow-hidden rounded-2xl \x62order \x62order-white/\x310 \x62g-asphalt-2 [&]:aspect-[4/5]"}>
                <img className={"h-full w-full transition-transform \x64uration-700 \x68over:\x73cale-105 [&]:object-cover"} alt="Burrito (foto ilustrativa)" loading="lazy" src="/site-assets/7d0a341394fe1843.jpg" />
              </div>
            </figure>
            <figure className={"w-[62vw] shrink-0 pr-4 \x73m:\x77-[\x3300px]"}>
              <div className={"overflow-hidden rounded-2xl \x62order \x62order-white/\x310 \x62g-asphalt-2 [&]:aspect-[4/5]"}>
                <img className={"h-full w-full transition-transform \x64uration-700 \x68over:\x73cale-105 [&]:object-cover"} alt="Cartaz Txonado$ mini" loading="lazy" src="/site-assets/dc1be6b428b61379.jpg" />
              </div>
            </figure>
            <figure className={"w-[62vw] shrink-0 pr-4 \x73m:\x77-[\x3300px]"}>
              <div className={"overflow-hidden rounded-2xl \x62order \x62order-white/\x310 \x62g-asphalt-2 [&]:aspect-[4/5]"}>
                <img className={"h-full w-full transition-transform \x64uration-700 \x68over:\x73cale-105 [&]:object-cover"} alt="Tacos (foto ilustrativa)" loading="lazy" src="/site-assets/bf97d3a004dcc4e3.jpg" />
              </div>
            </figure>
            <figure className={"w-[62vw] shrink-0 pr-4 \x73m:\x77-[\x3300px]"}>
              <div className={"overflow-hidden rounded-2xl \x62order \x62order-white/\x310 \x62g-asphalt-2 [&]:aspect-[4/5]"}>
                <img className={"h-full w-full transition-transform \x64uration-700 \x68over:\x73cale-105 [&]:object-cover"} alt="Chef do Alitas — Delivery ON" loading="lazy" src="/site-assets/8371a834cea1f216.jpg" />
              </div>
            </figure>
            <figure className={"w-[62vw] shrink-0 pr-4 \x73m:\x77-[\x3300px]"}>
              <div className={"overflow-hidden rounded-2xl \x62order \x62order-white/\x310 \x62g-asphalt-2 [&]:aspect-[4/5]"}>
                <img className={"h-full w-full transition-transform \x64uration-700 \x68over:\x73cale-105 [&]:object-cover"} alt="Cartaz Mexican Combo" loading="lazy" src="/site-assets/769cdee13b19ba32.jpg" />
              </div>
            </figure>
            <figure className={"w-[62vw] shrink-0 pr-4 \x73m:\x77-[\x3300px]"}>
              <div className={"overflow-hidden rounded-2xl \x62order \x62order-white/\x310 \x62g-asphalt-2 [&]:aspect-[4/5]"}>
                <img className={"h-full w-full transition-transform \x64uration-700 \x68over:\x73cale-105 [&]:object-cover"} alt="Batata frita (foto ilustrativa)" loading="lazy" src="/site-assets/f264f92759fd96a1.jpg" />
              </div>
            </figure>
            <figure className={"w-[62vw] shrink-0 pr-4 \x73m:\x77-[\x3300px]"} aria-hidden="true">
              <div className={"overflow-hidden rounded-2xl \x62order \x62order-white/\x310 \x62g-asphalt-2 [&]:aspect-[4/5]"}>
                <img className={"h-full w-full transition-transform \x64uration-700 \x68over:\x73cale-105 [&]:object-cover"} alt="" loading="lazy" src="/site-assets/a7b0b4fe7a8d1985.jpg" />
              </div>
            </figure>
            <figure className={"w-[62vw] shrink-0 pr-4 \x73m:\x77-[\x3300px]"} aria-hidden="true">
              <div className={"overflow-hidden rounded-2xl \x62order \x62order-white/\x310 \x62g-asphalt-2 [&]:aspect-[4/5]"}>
                <img className={"h-full w-full transition-transform \x64uration-700 \x68over:\x73cale-105 [&]:object-cover"} alt="" loading="lazy" src="/site-assets/7d0a341394fe1843.jpg" />
              </div>
            </figure>
            <figure className={"w-[62vw] shrink-0 pr-4 \x73m:\x77-[\x3300px]"} aria-hidden="true">
              <div className={"overflow-hidden rounded-2xl \x62order \x62order-white/\x310 \x62g-asphalt-2 [&]:aspect-[4/5]"}>
                <img className={"h-full w-full transition-transform \x64uration-700 \x68over:\x73cale-105 [&]:object-cover"} alt="" loading="lazy" src="/site-assets/dc1be6b428b61379.jpg" />
              </div>
            </figure>
            <figure className={"w-[62vw] shrink-0 pr-4 \x73m:\x77-[\x3300px]"} aria-hidden="true">
              <div className={"overflow-hidden rounded-2xl \x62order \x62order-white/\x310 \x62g-asphalt-2 [&]:aspect-[4/5]"}>
                <img className={"h-full w-full transition-transform \x64uration-700 \x68over:\x73cale-105 [&]:object-cover"} alt="" loading="lazy" src="/site-assets/bf97d3a004dcc4e3.jpg" />
              </div>
            </figure>
            <figure className={"w-[62vw] shrink-0 pr-4 \x73m:\x77-[\x3300px]"} aria-hidden="true">
              <div className={"overflow-hidden rounded-2xl \x62order \x62order-white/\x310 \x62g-asphalt-2 [&]:aspect-[4/5]"}>
                <img className={"h-full w-full transition-transform \x64uration-700 \x68over:\x73cale-105 [&]:object-cover"} alt="" loading="lazy" src="/site-assets/8371a834cea1f216.jpg" />
              </div>
            </figure>
            <figure className={"w-[62vw] shrink-0 pr-4 \x73m:\x77-[\x3300px]"} aria-hidden="true">
              <div className={"overflow-hidden rounded-2xl \x62order \x62order-white/\x310 \x62g-asphalt-2 [&]:aspect-[4/5]"}>
                <img className={"h-full w-full transition-transform \x64uration-700 \x68over:\x73cale-105 [&]:object-cover"} alt="" loading="lazy" src="/site-assets/769cdee13b19ba32.jpg" />
              </div>
            </figure>
            <figure className={"w-[62vw] shrink-0 pr-4 \x73m:\x77-[\x3300px]"} aria-hidden="true">
              <div className={"overflow-hidden rounded-2xl \x62order \x62order-white/\x310 \x62g-asphalt-2 [&]:aspect-[4/5]"}>
                <img className={"h-full w-full transition-transform \x64uration-700 \x68over:\x73cale-105 [&]:object-cover"} alt="" loading="lazy" src="/site-assets/f264f92759fd96a1.jpg" />
              </div>
            </figure>
          </div>
        </div>
      </div>
      <div className={"\x6dx-auto mt-16 grid max-w-[1440px] gap-3 \x70x-5 \x73m:\x67rid-cols-2 \x73m:\x70x-8 \x6cg:\x67rid-cols-4"}>
        <a className={"group flex items-center justify-between gap-4 rounded-2xl \x62order \x62order-white/\x310 \x62g-asphalt-2 p-5 transition-colors \x68over:\x62order-alitas-yellow"} style={{ opacity: "1", transform: "none" }} href="https://www.instagram.com/alitasmz/" rel="noopener noreferrer" target="_blank">
          <span className="flex items-center gap-4">
            <span className={"grid h-12 w-12 place-items-center rounded-full \x62g-alitas-red text-white transition-colors \x67roup-hover:\x62g-alitas-yellow \x67roup-hover:\x74ext-asphalt"}>
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
                <circle cx="12" cy="12" r="4.2" />
                <circle cx="17.6" cy="6.4" r="1.2" fill="currentColor" stroke="none" />
              </svg>
            </span>
            <span>
              <span className={"block \x66ont-display \x74ext-2xl \x66ont-black italic \x6ceading-none"}>@alitasmz</span>
              <span className={"mt-1 block \x74ext-xs text-zinc-300"}>Instagram principal</span>
            </span>
          </span>
          <svg className={"h-5 w-5 text-zinc-400 transition-transform \x67roup-hover:\x2dtranslate-y-0.\x35 \x67roup-hover:\x74ranslate-x-0.\x35 \x67roup-hover:\x74ext-alitas-yellow"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M7 7h10v10" />
            <path d="M7 17 17 7" />
          </svg>
        </a>
        <a className={"group flex items-center justify-between gap-4 rounded-2xl \x62order \x62order-white/\x310 \x62g-asphalt-2 p-5 transition-colors \x68over:\x62order-alitas-yellow"} style={{ opacity: "1", transform: "none" }} href="https://www.instagram.com/alitas.jardim/?g=5" rel="noopener noreferrer" target="_blank">
          <span className="flex items-center gap-4">
            <span className={"grid h-12 w-12 place-items-center rounded-full \x62g-alitas-red text-white transition-colors \x67roup-hover:\x62g-alitas-yellow \x67roup-hover:\x74ext-asphalt"}>
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
                <circle cx="12" cy="12" r="4.2" />
                <circle cx="17.6" cy="6.4" r="1.2" fill="currentColor" stroke="none" />
              </svg>
            </span>
            <span>
              <span className={"block \x66ont-display \x74ext-2xl \x66ont-black italic \x6ceading-none"}>@alitas.jardim</span>
              <span className={"mt-1 block \x74ext-xs text-zinc-300"}>Alitas Jardim</span>
            </span>
          </span>
          <svg className={"h-5 w-5 text-zinc-400 transition-transform \x67roup-hover:\x2dtranslate-y-0.\x35 \x67roup-hover:\x74ranslate-x-0.\x35 \x67roup-hover:\x74ext-alitas-yellow"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M7 7h10v10" />
            <path d="M7 17 17 7" />
          </svg>
        </a>
        <a className={"group flex items-center justify-between gap-4 rounded-2xl \x62order \x62order-white/\x310 \x62g-asphalt-2 p-5 transition-colors \x68over:\x62order-alitas-yellow"} style={{ opacity: "1", transform: "none" }} href="https://www.instagram.com/alitas_matola/?g=5" rel="noopener noreferrer" target="_blank">
          <span className="flex items-center gap-4">
            <span className={"grid h-12 w-12 place-items-center rounded-full \x62g-alitas-red text-white transition-colors \x67roup-hover:\x62g-alitas-yellow \x67roup-hover:\x74ext-asphalt"}>
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
                <circle cx="12" cy="12" r="4.2" />
                <circle cx="17.6" cy="6.4" r="1.2" fill="currentColor" stroke="none" />
              </svg>
            </span>
            <span>
              <span className={"block \x66ont-display \x74ext-2xl \x66ont-black italic \x6ceading-none"}>@alitas_matola</span>
              <span className={"mt-1 block \x74ext-xs text-zinc-300"}>Alitas Matola</span>
            </span>
          </span>
          <svg className={"h-5 w-5 text-zinc-400 transition-transform \x67roup-hover:\x2dtranslate-y-0.\x35 \x67roup-hover:\x74ranslate-x-0.\x35 \x67roup-hover:\x74ext-alitas-yellow"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M7 7h10v10" />
            <path d="M7 17 17 7" />
          </svg>
        </a>
        <a className={"group flex items-center justify-between gap-4 rounded-2xl \x62order \x62order-white/\x310 \x62g-asphalt-2 p-5 transition-colors \x68over:\x62order-alitas-yellow"} style={{ opacity: "1", transform: "none" }} href="https://www.instagram.com/alitas.desserts/?g=5" rel="noopener noreferrer" target="_blank">
          <span className="flex items-center gap-4">
            <span className={"grid h-12 w-12 place-items-center rounded-full \x62g-alitas-red text-white transition-colors \x67roup-hover:\x62g-alitas-yellow \x67roup-hover:\x74ext-asphalt"}>
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
                <circle cx="12" cy="12" r="4.2" />
                <circle cx="17.6" cy="6.4" r="1.2" fill="currentColor" stroke="none" />
              </svg>
            </span>
            <span>
              <span className={"block \x66ont-display \x74ext-2xl \x66ont-black italic \x6ceading-none"}>@alitas.desserts</span>
              <span className={"mt-1 block \x74ext-xs text-zinc-300"}>Alitas Desserts</span>
            </span>
          </span>
          <svg className={"h-5 w-5 text-zinc-400 transition-transform \x67roup-hover:\x2dtranslate-y-0.\x35 \x67roup-hover:\x74ranslate-x-0.\x35 \x67roup-hover:\x74ext-alitas-yellow"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M7 7h10v10" />
            <path d="M7 17 17 7" />
          </svg>
        </a>
        <a className={"group flex items-center justify-between gap-4 rounded-2xl \x62order \x62order-white/\x310 \x62g-asphalt-2 p-5 transition-colors \x68over:\x62order-alitas-yellow"} style={{ opacity: "1", transform: "none" }} href="https://www.facebook.com/AlitasMoz/" rel="noopener noreferrer" target="_blank">
          <span className="flex items-center gap-4">
            <span className={"grid h-12 w-12 place-items-center rounded-full \x62g-alitas-red text-white transition-colors \x67roup-hover:\x62g-alitas-yellow \x67roup-hover:\x74ext-asphalt"}>
              <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="currentColor" d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
              </svg>
            </span>
            <span>
              <span className={"block \x66ont-display \x74ext-2xl \x66ont-black italic \x6ceading-none"}>AlitasMoz</span>
              <span className={"mt-1 block \x74ext-xs text-zinc-300"}>Facebook</span>
            </span>
          </span>
          <svg className={"h-5 w-5 text-zinc-400 transition-transform \x67roup-hover:\x2dtranslate-y-0.\x35 \x67roup-hover:\x74ranslate-x-0.\x35 \x67roup-hover:\x74ext-alitas-yellow"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M7 7h10v10" />
            <path d="M7 17 17 7" />
          </svg>
        </a>
        <a className={"group flex items-center justify-between gap-4 rounded-2xl \x62order \x62order-white/\x310 \x62g-asphalt-2 p-5 transition-colors \x68over:\x62order-alitas-yellow"} style={{ opacity: "1", transform: "none" }} href="https://www.tiktok.com/@alitasmz" rel="noopener noreferrer" target="_blank">
          <span className="flex items-center gap-4">
            <span className={"grid h-12 w-12 place-items-center rounded-full \x62g-alitas-red text-white transition-colors \x67roup-hover:\x62g-alitas-yellow \x67roup-hover:\x74ext-asphalt"}>
              <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="currentColor" d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
              </svg>
            </span>
            <span>
              <span className={"block \x66ont-display \x74ext-2xl \x66ont-black italic \x6ceading-none"}>@alitasmz</span>
              <span className={"mt-1 block \x74ext-xs text-zinc-300"}>TikTok</span>
            </span>
          </span>
          <svg className={"h-5 w-5 text-zinc-400 transition-transform \x67roup-hover:\x2dtranslate-y-0.\x35 \x67roup-hover:\x74ranslate-x-0.\x35 \x67roup-hover:\x74ext-alitas-yellow"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M7 7h10v10" />
            <path d="M7 17 17 7" />
          </svg>
        </a>
        <a className={"group flex items-center justify-between gap-4 rounded-2xl \x62order \x62order-white/\x310 \x62g-asphalt-2 p-5 transition-colors \x68over:\x62order-alitas-yellow"} style={{ opacity: "1", transform: "none" }} href="https://youtube.com/channel/UCOmOlICheZX5CnkUxJWINRA" rel="noopener noreferrer" target="_blank">
          <span className="flex items-center gap-4">
            <span className={"grid h-12 w-12 place-items-center rounded-full \x62g-alitas-red text-white transition-colors \x67roup-hover:\x62g-alitas-yellow \x67roup-hover:\x74ext-asphalt"}>
              <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="currentColor" d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
              </svg>
            </span>
            <span>
              <span className={"block \x66ont-display \x74ext-2xl \x66ont-black italic \x6ceading-none"}>Alitas</span>
              <span className={"mt-1 block \x74ext-xs text-zinc-300"}>YouTube</span>
            </span>
          </span>
          <svg className={"h-5 w-5 text-zinc-400 transition-transform \x67roup-hover:\x2dtranslate-y-0.\x35 \x67roup-hover:\x74ranslate-x-0.\x35 \x67roup-hover:\x74ext-alitas-yellow"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M7 7h10v10" />
            <path d="M7 17 17 7" />
          </svg>
        </a>
        <a className={"flex flex-col justify-between gap-3 rounded-2xl \x62g-alitas-yellow p-5 text-asphalt"} style={{ opacity: "1", transform: "none" }} href={"https://www.google.com/search?q=alitas&oq=alitas&gs_lcrp=EgZjaHJvbWUyBggAEEUYOTIHCAEQABiABDINCAIQLhivARjHARiABDINCAMQLhivARjHARiABDIHCAQQABiABDIHCAUQABiABDIHCAYQABiABDIHCAcQABiABDIHCAgQABiABDIHCAkQABiABNIBCDE3NDJqMGo3qAIAsAIA&sourceid=chrome&source=chrome.ob&ie=UTF-8"} rel="noopener noreferrer" target="_blank">
          <span className="flex gap-1 text-alitas-red">
            <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
              <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
            </svg>
            <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
              <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
            </svg>
            <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
              <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
            </svg>
            <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
              <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
            </svg>
            <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
              <polygon points="12 1.5 15.1 8.3 22.5 9.1 17 14.1 18.5 21.5 12 17.8 5.5 21.5 7 14.1 1.5 9.1 8.9 8.3" fill="currentColor" />
            </svg>
          </span>
          <span className={"\x66ont-display \x74ext-2xl \x66ont-black uppercase italic \x6ceading-none"}>Já provaste? Conta no Google</span>
          <span className={"flex items-center gap-1 \x74ext-xs \x66ont-semibold"}>Ver e deixar avaliação <svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 7h10v10" /><path d="M7 17 17 7" /></svg></span>
        </a>
      </div>
    </section>
  );
}

function ImportedFooter() {
  return (
    <footer className={"relative overflow-hidden \x62order-t \x62order-white/\x310 \x62g-asphalt pb-28 pt-20 \x6dd:\x70b-12"} id="contactos">
      <div className="halftone pointer-events-none absolute inset-0 opacity-40 [mask-image:linear-gradient(rgb(0,0,0),rgba(0,0,0,0)_70%)]" aria-hidden="true" />
      <div className={"relative \x6dx-auto max-w-[1440px] \x70x-5 \x73m:\x70x-8"}>
        <div className={"relative \x6dx-auto w-full [max-width:56rem]"} style={{ opacity: "1", transform: "perspective(900px)" }}>
          <img className="block w-full" alt="Alitas — Las Mejores Alitas Picantes" loading="lazy" src="/site-assets/266ee16397469284.png" />
          <span className="logo-shine absolute inset-0" style={{ maskImage: "url(\"/site-assets/266ee16397469284.png\")" } as CSSProperties} aria-hidden="true" />
        </div>
        <div className={"mt-16 grid gap-12 \x6cg:\x67rid-cols-12"}>
          <div className="[@media(min-width:1024px)]:[grid-column:span_8/span_8]">
            <p className={"\x66ont-mono \x74ext-xs \x74racking-[\x30.\x33em] text-alitas-yellow"}>LIGA OU MANDA WHATSAPP</p>
            <div className="mt-6">
              <div className={"grid gap-6 \x73m:\x67rid-cols-2 \x6cg:\x67rid-cols-4"}>
                <div>
                  <p className={"inline-block \x2dskew-x-6 \x62g-alitas-red \x70x-3 \x70y-1 \x66ont-display \x74ext-xl \x66ont-black uppercase italic text-white"}>Alitas 1</p>
                  <a className={"mt-3 flex items-center gap-2 \x74ext-sm text-zinc-200 \x68over:\x74ext-alitas-yellow [&]:min-h-[40px]"} href="tel:+258870124173"><svg className="h-4 w-4 text-alitas-yellow" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384" /></svg> +258 87 012 4173</a>
                  <a className={"flex items-center gap-2 \x74ext-sm text-zinc-200 \x68over:\x74ext-alitas-yellow [&]:min-h-[40px]"} href="https://wa.me/258857924173" rel="noopener noreferrer" target="_blank"><svg className="h-4 w-4 text-alitas-yellow" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" /></svg> +258 85 792 4173</a>
                </div>
                <div>
                  <p className={"inline-block \x2dskew-x-6 \x62g-alitas-red \x70x-3 \x70y-1 \x66ont-display \x74ext-xl \x66ont-black uppercase italic text-white"}>Alitas Delivery</p>
                  <a className={"mt-3 flex items-center gap-2 \x74ext-sm text-zinc-200 \x68over:\x74ext-alitas-yellow [&]:min-h-[40px]"} href="tel:+258868104132"><svg className="h-4 w-4 text-alitas-yellow" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384" /></svg> +258 86 810 4132</a>
                  <a className={"flex items-center gap-2 \x74ext-sm text-zinc-200 \x68over:\x74ext-alitas-yellow [&]:min-h-[40px]"} href="https://wa.me/258847104132" rel="noopener noreferrer" target="_blank"><svg className="h-4 w-4 text-alitas-yellow" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" /></svg> +258 84 710 4132</a>
                </div>
                <div>
                  <p className={"inline-block \x2dskew-x-6 \x62g-alitas-red \x70x-3 \x70y-1 \x66ont-display \x74ext-xl \x66ont-black uppercase italic text-white"}>Alitas Matola</p>
                  <a className={"mt-3 flex items-center gap-2 \x74ext-sm text-zinc-200 \x68over:\x74ext-alitas-yellow [&]:min-h-[40px]"} href="tel:+258879210408"><svg className="h-4 w-4 text-alitas-yellow" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384" /></svg> +258 87 921 0408</a>
                  <a className={"flex items-center gap-2 \x74ext-sm text-zinc-200 \x68over:\x74ext-alitas-yellow [&]:min-h-[40px]"} href="https://wa.me/258843910408" rel="noopener noreferrer" target="_blank"><svg className="h-4 w-4 text-alitas-yellow" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" /></svg> +258 84 391 0408</a>
                </div>
                <div>
                  <p className={"inline-block \x2dskew-x-6 \x62g-alitas-red \x70x-3 \x70y-1 \x66ont-display \x74ext-xl \x66ont-black uppercase italic text-white"}>Alitas Jardim</p>
                  <a className={"mt-3 flex items-center gap-2 \x74ext-sm text-zinc-200 \x68over:\x74ext-alitas-yellow [&]:min-h-[40px]"} href="tel:+258872918662"><svg className="h-4 w-4 text-alitas-yellow" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384" /></svg> +258 87 291 8662</a>
                  <a className={"flex items-center gap-2 \x74ext-sm text-zinc-200 \x68over:\x74ext-alitas-yellow [&]:min-h-[40px]"} href="https://wa.me/258845191537" rel="noopener noreferrer" target="_blank"><svg className="h-4 w-4 text-alitas-yellow" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" /></svg> +258 84 519 1537</a>
                </div>
              </div>
            </div>
          </div>
          <div className="[@media(min-width:1024px)]:[grid-column:span_4/span_4]">
            <p className={"\x66ont-mono \x74ext-xs \x74racking-[\x30.\x33em] text-alitas-yellow"}>SEGUE O FOGO</p>
            <div className={"mt-6 flex gap-2 [&]:flex-wrap"}>
              <a className="chip-link min-h-[44px]" href="https://www.instagram.com/alitasmz/" rel="noopener noreferrer" target="_blank"><svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.6" cy="6.4" r="1.2" fill="currentColor" stroke="none" /></svg> @alitasmz</a>
              <a className="chip-link min-h-[44px]" href="https://www.instagram.com/alitas.jardim/?g=5" rel="noopener noreferrer" target="_blank"><svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.6" cy="6.4" r="1.2" fill="currentColor" stroke="none" /></svg> @alitas.jardim</a>
              <a className="chip-link min-h-[44px]" href="https://www.instagram.com/alitas_matola/?g=5" rel="noopener noreferrer" target="_blank"><svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.6" cy="6.4" r="1.2" fill="currentColor" stroke="none" /></svg> @alitas_matola</a>
              <a className="chip-link min-h-[44px]" href="https://www.instagram.com/alitas.desserts/?g=5" rel="noopener noreferrer" target="_blank"><svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.6" cy="6.4" r="1.2" fill="currentColor" stroke="none" /></svg> @alitas.desserts</a>
              <a className="chip-link min-h-[44px]" href="https://www.facebook.com/AlitasMoz/" rel="noopener noreferrer" target="_blank"><svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" /></svg> AlitasMoz</a>
              <a className="chip-link min-h-[44px]" href="https://www.tiktok.com/@alitasmz" rel="noopener noreferrer" target="_blank"><svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" /></svg> @alitasmz</a>
              <a className="chip-link min-h-[44px]" href="https://youtube.com/channel/UCOmOlICheZX5CnkUxJWINRA" rel="noopener noreferrer" target="_blank"><svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" /></svg> Alitas</a>
            </div>
            <div className="mt-8 flex items-center gap-4">
              <img className="h-16 w-16 rounded-full" alt="Selo Certificado Halal" loading="lazy" src="/site-assets/4e090d7f39040310.png" />
              <p className={"\x74ext-sm text-zinc-300"}>Certificado Halal.</p>
            </div>
          </div>
        </div>
        <div className={"mt-14 flex items-center gap-3 \x62order-t \x62order-white/\x310 pt-8 [&]:flex-wrap"}>
          <button className={"btn-yellow h-12 \x74ext-lg [&]:justify-center"} type="button"><svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" /></svg> Repetir a ignição</button>
          <button className={"grid h-11 w-11 shrink-0 place-items-center rounded-full \x62order transition-colors \x62order-white/\x320 \x62g-white/\x35 text-zinc-100 \x68over:\x62order-alitas-yellow \x68over:\x74ext-alitas-yellow"} type="button" aria-pressed="false" aria-label="Ligar som" title="Som desligado">
            <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z" />
              <line x1="22" x2="16" y1="9" y2="15" />
              <line x1="16" x2="22" y1="9" y2="15" />
            </svg>
          </button>
          <button className="chip-link min-h-[44px]" type="button"><svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 7-7 7 7" /><path d="M12 19V5" /></svg> Voltar ao topo</button>
        </div>
        <div className={"mt-8 flex flex-col justify-between gap-2 \x74ext-xs text-zinc-400 \x73m:\x66lex-row"}>
          <p>© 2026 ALITAS · Las Mejores Alitas Picantes · Maputo · Matola</p>
          <p>Preços e disponibilidade confirmados pela loja no WhatsApp.</p>
        </div>
      </div>
    </footer>
  );
}


function useImportedLayout() {
  useEffect(() => {
    const scrollingAreas = Array.from(document.querySelectorAll<HTMLElement>("[data-site-import-scroll-root]"));
    const scrollTop = () =>
      scrollingAreas.find(
        (node) =>
          node.clientHeight > 0 &&
          node.scrollHeight > node.clientHeight &&
          /^(auto|scroll)$/.test(getComputedStyle(node).overflowY),
      )?.scrollTop ?? window.scrollY;
    const scrollHeaders = Array.from(document.querySelectorAll<HTMLElement>("[data-site-import-scroll-header]"))
      .slice(0, 128)
      .flatMap((node) => {
        try {
          const states = JSON.parse(node.dataset["siteImportScrollHeader"] || "{}");
          if (!states || typeof states !== "object") return [];
          for (const key of ["desktop", "mobile"]) {
            const state = states[key];
            if (
              !state ||
              !Array.isArray(state.added) ||
              !Array.isArray(state.removed) ||
              state.added.length + state.removed.length > 32
            )
              delete states[key];
          }
          return [
            {
              node,
              states,
              original: new Set(node.classList),
              originalFill: node.getAttribute("fill"),
              transform: node.style.getPropertyValue("transform"),
              priority: node.style.getPropertyPriority("transform"),
            },
          ];
        } catch {
          return [];
        }
      });
    function syncScrollHeaders(reset = false) {
      for (const { node, states, original, originalFill, transform, priority } of scrollHeaders) {
        if (!reset && node.getAttribute("data-import-menu-open") === "true") continue;
        const state = states[innerWidth < 768 ? "mobile" : "desktop"];
        if ([states.desktop, states.mobile].some((entry) => entry && Object.hasOwn(entry, "fill"))) {
          if (originalFill === null) node.removeAttribute("fill");
          else node.setAttribute("fill", originalFill);
        }
        if (states.desktop?.transform || states.mobile?.transform) {
          if (transform) node.style.setProperty("transform", transform, priority);
          else node.style.removeProperty("transform");
        }
        for (const value of [states.desktop, states.mobile].filter(Boolean) as {
          added: string[];
          removed: string[];
        }[]) {
          for (const token of [...(value.added || []), ...(value.removed || [])]) {
            if (typeof token !== "string" || !token || /\s/.test(token)) continue;
            node.classList.toggle(token, original.has(token));
          }
        }
        if (reset || !state || !Number.isFinite(state.threshold) || scrollTop() < state.threshold) continue;
        let until = state.until;
        if (
          typeof state.untilAnchor === "string" &&
          /^\d$/.test(state.untilAnchor) &&
          Number.isFinite(state.untilProgress) &&
          Math.abs(state.untilProgress) <= 2
        ) {
          const anchor = document.querySelector<HTMLElement>(
            '[data-site-import-header-end="' + state.untilAnchor + '"]',
          );
          if (anchor) until = anchor.getBoundingClientRect().top + scrollTop() + innerHeight * state.untilProgress;
        }
        if (Number.isFinite(until) && scrollTop() >= until) continue;
        if (state.fill === null) node.removeAttribute("fill");
        else if (typeof state.fill === "string" && state.fill.length <= 256 && !/url\(/i.test(state.fill))
          node.setAttribute("fill", state.fill);
        if (
          typeof state.transform === "string" &&
          state.transform.length <= 128 &&
          CSS.supports("transform", state.transform)
        )
          node.style.setProperty("transform", state.transform, "important");
        for (const token of state.added || [])
          if (typeof token === "string" && token && !/\s/.test(token)) node.classList.add(token);
        for (const token of state.removed || [])
          if (typeof token === "string" && token && !/\s/.test(token)) node.classList.remove(token);
      }
    }
    const handleScroll = () => {
      syncScrollHeaders();
    };
    function resizeSummaries() {
      syncScrollHeaders();
    }
    document.addEventListener("load", handleScroll, true);
    resizeSummaries();
    const parallaxFrame = requestAnimationFrame(handleScroll);
    window.addEventListener("resize", resizeSummaries);
    document.addEventListener("scroll", handleScroll, { passive: true, capture: true });
    return () => {
      cancelAnimationFrame(parallaxFrame);
      syncScrollHeaders(true);
      document.removeEventListener("load", handleScroll, true);
      window.removeEventListener("resize", resizeSummaries);
      document.removeEventListener("scroll", handleScroll, true);
    };
  }, []);
}

function subscribeMobile(onChange: () => void) {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
}

const PageContext = createContext({category:"Tudo", count:0});
const prices: Record<string, number> = {"Mexican Combo":990,"Txonado$ mini":700,"Picanha Burger":450,"Mexican Burger":450};
const orderStores = [{name:"Alitas 1",phone:"258857924173"},{name:"Alitas Delivery",phone:"258847104132"},{name:"Alitas Matola",phone:"258843910408"},{name:"Alitas Jardim",phone:"258845191537"}];
function ImportedCart({items,setItems,close,browse}:{items:Record<string,number>;setItems: React.Dispatch<React.SetStateAction<Record<string,number>>>;close:()=>void;browse:()=>void}) {
  const [store,setStore]=useState("");
  const [mode,setMode]=useState("Entrega");
  const [name,setName]=useState("");
  const [bairro,setBairro]=useState("");
  const [address,setAddress]=useState("");
  const [notes,setNotes]=useState("");
  const [preview,setPreview]=useState(false);
  const panel=useRef<HTMLDivElement>(null);
  const rows=Object.entries(items).filter(([,qty])=>qty>0);
  const total=rows.reduce((sum,[name,qty])=>sum+(prices[name] ?? 0)*qty,0);
  const message=["Olá, Alitas! Quero fazer um pedido.",`Loja: ${store}`,`Tipo: ${mode}`,`Nome: ${name}`,...rows.map(([name,qty])=>`${qty}× ${name} — ${prices[name] ? `${prices[name]*qty} MT` : 'preço a confirmar'}`),`Subtotal confirmado: ${total} MT`,...(mode==='Entrega'?[`Bairro: ${bairro}`,`Morada: ${address}`]:[]),notes ? `Observações: ${notes}` : '',"Preços e disponibilidade confirmados pela loja."].filter(Boolean).join('\n');
  const selected=orderStores.find(s=>s.name===store);
  const ready=Boolean(selected && name.trim() && (mode==='Levantamento' || (bairro.trim() && address.trim())));
  const change=(name:string,delta:number)=>setItems(v=>({...v,[name]:Math.max(0,(v[name] ?? 0)+delta)}));
  return <div className="alitas-cart-overlay" onClick={close}><div data-import-panel ref={panel} className="alitas-cart" role="dialog" aria-modal="true" aria-labelledby="cart-title" onClick={e=>e.stopPropagation()} onKeyDown={e=>{
    if(e.key !== 'Tab') return; const elements=Array.from(panel.current?.querySelectorAll<HTMLElement>('button:not(:disabled),input,textarea,a[href]') ?? []);const first=elements[0];const last=elements.at(-1);if(e.shiftKey && document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey && document.activeElement===last){e.preventDefault();first?.focus();}
  }}>
    <div className="alitas-cart-heading"><div><h2 id="cart-title">O teu pedido</h2><p>{rows.reduce((n,[,qty])=>n+qty,0)} ITEM · ENVIO PELO WHATSAPP</p></div><button type="button" aria-label="Fechar pedido" onClick={close}>×</button></div>
    {!rows.length ? <div className="alitas-cart-empty"><h3>Ainda sem fogo?</h3><p>O teu pedido está vazio.</p><button className="btn-fire" type="button" onClick={browse}>Ver o menu</button></div> : <>
      {rows.map(([name,qty])=><div className="alitas-cart-item" key={name}><div><h3>{name}</h3><p>{prices[name] ? `${prices[name]*qty} MT` : '[preço a confirmar]'}</p></div><div className="alitas-quantity"><button type="button" aria-label={`Menos ${name}`} onClick={()=>change(name,-1)}>−</button><span>{qty}</span><button type="button" aria-label={`Mais ${name}`} onClick={()=>change(name,1)}>+</button></div></div>)}
      <div className="alitas-cart-total"><span>SUBTOTAL CONFIRMADO</span><strong>{total} MT</strong></div><button type="button" className="chip-link" onClick={()=>setItems({})}>Esvaziar pedido</button>
      <h3 className="alitas-checkout-title">01 Escolhe a loja</h3><div className="alitas-store-options">{orderStores.map(s=><button type="button" key={s.name} aria-pressed={store===s.name} onClick={()=>setStore(s.name)}><strong>{s.name}</strong><span>{s.name==='Alitas Matola'||s.name==='Alitas Jardim'?'Horário: ver lojas':'Horário a confirmar'}</span></button>)}</div>
      <h3 className="alitas-checkout-title">02 Como queres receber?</h3><div className="alitas-mode-options">{['Entrega','Levantamento'].map(m=><button type="button" key={m} aria-pressed={mode===m} onClick={()=>setMode(m)}>{m}</button>)}</div>
      <h3 className="alitas-checkout-title">03 Os teus dados</h3><div className="alitas-checkout-fields"><label>Nome<input value={name} onChange={e=>setName(e.target.value)} placeholder="Como te chamas?"/></label>{mode==='Entrega' && <><label>Bairro<input value={bairro} onChange={e=>setBairro(e.target.value)} placeholder="Ex.: Sommerschield, Machava…"/></label><label>Morada / ponto de referência<input value={address} onChange={e=>setAddress(e.target.value)} placeholder="Rua, número, perto de…"/></label></>}<label>Observações (opcional)<textarea value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Mais picante? Sem cebola? Diz aqui."/></label></div>
      <details open={preview} onToggle={e=>setPreview(e.currentTarget.open)}><summary>PRÉ-VISUALIZAR MENSAGEM</summary><pre>{message}</pre></details>
      {ready && selected ? <a className="btn-fire alitas-send" href={`https://wa.me/${selected.phone}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer">Enviar pedido ↗</a> : <button type="button" className="btn-fire alitas-send" disabled>Enviar pedido</button>}
      <p className="alitas-checkout-note">Abre o WhatsApp da loja com a mensagem pronta. O pedido só segue quando carregares em enviar.</p>
    </>}
  </div></div>;
}
