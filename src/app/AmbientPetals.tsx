"use client";

import React, { useEffect, useRef } from "react";

interface FallingPetal {
  x: number;
  y: number;
  size: number;
  vy: number;
  vx: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  rot: number;
  rotSpeed: number;
  tilt: number;
  tiltSpeed: number;
  alpha: number;
  palette: [string, string, string];
}

interface GoldDust {
  x: number;
  y: number;
  r: number;
  vy: number;
  phase: number;
  twinkleSpeed: number;
}

const PETAL_PALETTES: [string, string, string][] = [
  ["#FBE0D4", "#E2998D", "#B85E58"], // blush rose
  ["#FCE7DC", "#ECAFA0", "#C7786D"], // soft peach lotus
  ["#F9D5CE", "#D8857F", "#9E4D4B"], // deep dusty rose
  ["#FFF1E4", "#E9C0A6", "#C38A68"], // champagne petal
];

export default function AmbientPetals() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = parent.clientWidth || 420;
    let h = parent.clientHeight || 780;
    let rafId = 0;
    let lastTime = performance.now();

    const makePetal = (randomY: boolean): FallingPetal => ({
      x: Math.random() * w,
      y: randomY ? Math.random() * h : -20 - Math.random() * 80,
      size: 4.5 + Math.random() * 5.2,
      vy: 20 + Math.random() * 24,
      vx: -5 + Math.random() * 10,
      swayAmp: 12 + Math.random() * 18,
      swayFreq: 0.7 + Math.random() * 0.9,
      phase: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 1.4,
      tilt: Math.random() * Math.PI * 2,
      tiltSpeed: 1.0 + Math.random() * 1.6,
      alpha: 0.42 + Math.random() * 0.36,
      palette:
        PETAL_PALETTES[Math.floor(Math.random() * PETAL_PALETTES.length)],
    });

    const makeDust = (randomY: boolean): GoldDust => ({
      x: Math.random() * w,
      y: randomY ? Math.random() * h : -10 - Math.random() * 60,
      r: 0.8 + Math.random() * 1.4,
      vy: 10 + Math.random() * 14,
      phase: Math.random() * Math.PI * 2,
      twinkleSpeed: 1.8 + Math.random() * 2.2,
    });

    const petals: FallingPetal[] = Array.from({ length: 18 }, () =>
      makePetal(true)
    );
    const dust: GoldDust[] = Array.from({ length: 14 }, () => makeDust(true));

    const resize = () => {
      w = parent.clientWidth || 420;
      h = parent.clientHeight || 780;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(parent);

    const drawPetalShape = (p: FallingPetal, timeSec: number) => {
      const swayX = Math.sin(timeSec * p.swayFreq + p.phase) * p.swayAmp;
      const foldScale = 0.42 + 0.58 * Math.abs(Math.cos(p.tilt));
      const px = p.x + swayX;
      const py = p.y;

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(p.rot);
      ctx.scale(1, foldScale);
      ctx.globalAlpha = p.alpha;

      const s = p.size;
      const grad = ctx.createLinearGradient(-s, -s, s, s);
      grad.addColorStop(0, p.palette[0]);
      grad.addColorStop(0.55, p.palette[1]);
      grad.addColorStop(1, p.palette[2]);

      ctx.fillStyle = grad;
      ctx.beginPath();
      // Organic curved rose/lotus petal silhouette
      ctx.moveTo(0, -s);
      ctx.bezierCurveTo(s * 0.95, -s * 0.7, s * 1.05, s * 0.45, 0, s);
      ctx.bezierCurveTo(-s * 1.05, s * 0.45, -s * 0.95, -s * 0.7, 0, -s);
      ctx.fill();
      ctx.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const timeSec = now / 1000;

      ctx.clearRect(0, 0, w, h);

      // Soft floating gold dust motes
      for (let i = 0; i < dust.length; i++) {
        const d = dust[i];
        d.y += d.vy * dt;
        if (d.y > h + 12) {
          dust[i] = makeDust(false);
          continue;
        }
        const tw = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(timeSec * d.twinkleSpeed + d.phase));
        ctx.save();
        ctx.globalAlpha = tw;
        ctx.fillStyle = "#F7D987";
        ctx.shadowColor = "rgba(247, 217, 135, 0.75)";
        ctx.shadowBlur = 5;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Gently tumbling flower petals
      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.y += p.vy * dt;
        p.x += p.vx * dt;
        p.rot += p.rotSpeed * dt;
        p.tilt += p.tiltSpeed * dt;

        if (p.y > h + 24) {
          petals[i] = makePetal(false);
          continue;
        }
        if (p.x < -30) p.x = w + 20;
        if (p.x > w + 30) p.x = -20;

        drawPetalShape(p, timeSec);
      }

      rafId = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (!rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      document.removeEventListener("visibilitychange", onVisibility);
      ro.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} className="ambient-petals" aria-hidden="true" />;
}
