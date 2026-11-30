import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";

// Full-screen ember + spark field. Embers rise faster and denser as heat grows.
export const SparkCanvas = forwardRef(function SparkCanvas({ heatRef, originRef }, ref) {
  const canvasRef = useRef(null);
  const parts = useRef([]);

  useImperativeHandle(
    ref,
    () => ({
      burst(x, y, n = 40, power = 1) {
        for (let i = 0; i < n; i++) {
          const a = Math.random() * Math.PI * 2;
          const s = (220 + Math.random() * 760) * power;
          parts.current.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, decay: 0.7 + Math.random() * 1.1, size: 1 + Math.random() * 2.6, kind: "spark", hue: 20 + Math.random() * 35 });
        }
      },
    }),
    [],
  );

  useEffect(() => {
    const cv = canvasRef.current;
    const ctx = cv?.getContext("2d");
    if (!ctx) return undefined;
    let w = 0;
    let h = 0;
    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2200000 / Math.max(1,w*h)));
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      cv.style.width = `${w}px`;
      cv.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    let raf = 0;
    let last = performance.now();
    let emberAcc = 0;
    let sparkAcc = 0;
    let frame = 0;
    let origin = null;

    const loop = (t) => {
      if (document.hidden) return;
      const dt = Math.min((t - last) / 1000, 0.05);
      last = t;
      frame += 1;
      const heat = heatRef.current || 0;
      const P = parts.current;

      emberAcc += dt * (8 + heat * 140);
      while (emberAcc >= 1) {
        emberAcc -= 1;
        P.push({ x: Math.random() * w, y: h + 10, vx: (Math.random() - 0.5) * 30, vy: -(40 + Math.random() * 120) * (1 + heat * 2.2), life: 1, decay: 0.25 + Math.random() * 0.35, size: 0.8 + Math.random() * (1.4 + heat * 2.6), kind: "ember", hue: 15 + Math.random() * 40, ph: Math.random() * 6.28 });
      }

      if (frame % 15 === 1 && originRef?.current) {
        const r = originRef.current.getBoundingClientRect();
        origin = r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2, rad: r.width / 2 } : null;
      }
      if (origin && heat > 0.35) {
        sparkAcc += dt * heat * heat * 90;
        while (sparkAcc >= 1) {
          sparkAcc -= 1;
          const a = Math.random() * 6.283;
          const s = 150 + Math.random() * 520 * heat;
          P.push({ x: origin.x + Math.cos(a) * origin.rad, y: origin.y + Math.sin(a) * origin.rad, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 80, life: 1, decay: 1.4 + Math.random() * 1.6, size: 1 + Math.random() * 1.6, kind: "spark", hue: 30 + Math.random() * 25 });
        }
      }

      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      for (let i = P.length - 1; i >= 0; i--) {
        const p = P[i];
        p.life -= p.decay * dt;
        if (p.life <= 0 || p.y < -30) {
          P[i] = P[P.length - 1];
          P.pop();
          continue;
        }
        if (p.kind === "ember") {
          p.ph += dt * 3;
          p.x += (p.vx + Math.sin(p.ph) * 22) * dt;
          p.y += p.vy * dt;
          ctx.fillStyle = `hsla(${p.hue},100%,${50 + p.life * 25}%,${p.life * 0.9})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, 6.283);
          ctx.fill();
        } else {
          p.vy += 900 * dt;
          p.vx *= 0.985;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          ctx.strokeStyle = `hsla(${p.hue},100%,${60 + p.life * 30}%,${p.life})`;
          ctx.lineWidth = p.size;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03);
          ctx.stroke();
        }
      }
      const limit = w < 768 ? 360 : 650;
      if (P.length > limit) P.splice(0, P.length - limit);
      raf = requestAnimationFrame(loop);
    };
    const visibility = () => { cancelAnimationFrame(raf); if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } };
    document.addEventListener("visibilitychange", visibility);
    visibility();
    return () => {
      document.removeEventListener("visibilitychange", visibility);
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [heatRef, originRef]);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-[5]" />;
});
