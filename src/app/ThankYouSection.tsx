"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";

interface ThankYouSectionProps {
  scrollRoot?: HTMLElement | null;
}

interface SidePetal {
  fromLeft: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  rotSpeed: number;
  tilt: number;
  tiltSpeed: number;
  swayPhase: number;
  alpha: number;
  palette: [string, string, string];
}

const PETAL_PALETTES: [string, string, string][] = [
  ["#FAD4C5", "#E28E7F", "#B55249"],
  ["#FDE2D6", "#EC9F8F", "#C86B61"],
  ["#FCE6DF", "#DF8480", "#A6484A"],
  ["#FFF0E1", "#E7BA9D", "#BF825E"],
];

export default function ThankYouSection({ scrollRoot }: ThankYouSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const leftFlowerRef = useRef<HTMLImageElement>(null);
  const rightFlowerRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const leftFlower = leftFlowerRef.current;
    const rightFlower = rightFlowerRef.current;
    const canvas = canvasRef.current;
    if (!section || !leftFlower || !rightFlower || !canvas) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion) {
      gsap.set(leftFlower, { x: 0, opacity: 1, scale: 1 });
      gsap.set(rightFlower, { x: 0, opacity: 1, scale: 1, scaleX: -1 });
      return;
    }

    gsap.set(leftFlower, { xPercent: -65, opacity: 0, scale: 0.78, rotation: -10 });
    gsap.set(rightFlower, {
      xPercent: 65,
      opacity: 0,
      scale: 0.78,
      scaleX: -0.78,
      rotation: 10,
    });

    const ctx = canvas.getContext("2d");
    let w = section.clientWidth || 420;
    let h = section.clientHeight || 750;
    let rafId = 0;
    let active = false;
    let lastTime = performance.now();
    let swayTweenL: gsap.core.Tween | null = null;
    let swayTweenR: gsap.core.Tween | null = null;

    const spawnSidePetal = (initial = false): SidePetal => {
      const fromLeft = Math.random() < 0.5;
      const startY = h * (0.28 + Math.random() * 0.56);
      const speedX = 32 + Math.random() * 44;
      return {
        fromLeft,
        x: initial
          ? fromLeft
            ? Math.random() * (w * 0.45)
            : w - Math.random() * (w * 0.45)
          : fromLeft
          ? -18 - Math.random() * 30
          : w + 18 + Math.random() * 30,
        y: startY,
        vx: fromLeft ? speedX : -speedX,
        vy: 14 + Math.random() * 24,
        size: 5 + Math.random() * 5.5,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 2.1,
        tilt: Math.random() * Math.PI * 2,
        tiltSpeed: 1.4 + Math.random() * 1.8,
        swayPhase: Math.random() * Math.PI * 2,
        alpha: 0.55 + Math.random() * 0.35,
        palette:
          PETAL_PALETTES[Math.floor(Math.random() * PETAL_PALETTES.length)],
      };
    };

    const petals: SidePetal[] = Array.from({ length: 24 }, () =>
      spawnSidePetal(true)
    );

    const resize = () => {
      w = section.clientWidth || 420;
      h = section.clientHeight || 750;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(section);

    const tick = (now: number) => {
      if (!active || !ctx) {
        rafId = 0;
        return;
      }
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const t = now / 1000;

      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.x += p.vx * dt;
        p.y += (p.vy + Math.sin(t * 1.8 + p.swayPhase) * 10) * dt;
        p.rot += p.rotSpeed * dt;
        p.tilt += p.tiltSpeed * dt;

        const edgeDist = Math.min(p.x, w - p.x);
        const fadeOut =
          p.y > h * 0.92 ? Math.max(0, 1 - (p.y - h * 0.92) / (h * 0.08)) : 1;
        const fadeIn = Math.min(1, Math.max(0, (edgeDist + 10) / 36));

        if (p.y > h + 20 || p.x < -50 || p.x > w + 50) {
          petals[i] = spawnSidePetal(false);
          continue;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, 0.4 + 0.6 * Math.abs(Math.cos(p.tilt)));
        ctx.globalAlpha = p.alpha * fadeIn * fadeOut;

        const s = p.size;
        const grad = ctx.createLinearGradient(-s, -s, s, s);
        grad.addColorStop(0, p.palette[0]);
        grad.addColorStop(0.55, p.palette[1]);
        grad.addColorStop(1, p.palette[2]);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.bezierCurveTo(s * 0.95, -s * 0.7, s * 1.05, s * 0.45, 0, s);
        ctx.bezierCurveTo(-s * 1.05, s * 0.45, -s * 0.95, -s * 0.7, 0, -s);
        ctx.fill();
        ctx.restore();
      }

      rafId = requestAnimationFrame(tick);
    };

    const enterFlowers = () => {
      gsap.to(leftFlower, {
        xPercent: 0,
        opacity: 0.96,
        scale: 1,
        rotation: 8,
        duration: 1.05,
        ease: "power3.out",
        onComplete: () => {
          swayTweenL = gsap.to(leftFlower, {
            rotation: 12,
            y: -5,
            duration: 2.8,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          });
        },
      });
      gsap.to(rightFlower, {
        xPercent: 0,
        opacity: 0.96,
        scaleY: 1,
        scaleX: -1,
        rotation: -8,
        duration: 1.05,
        delay: 0.08,
        ease: "power3.out",
        onComplete: () => {
          swayTweenR = gsap.to(rightFlower, {
            rotation: -12,
            y: -5,
            duration: 3.1,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          });
        },
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.2) {
            if (!active) {
              active = true;
              lastTime = performance.now();
              if (!rafId) rafId = requestAnimationFrame(tick);
              enterFlowers();
            }
          } else {
            active = false;
          }
        }
      },
      { root: scrollRoot ?? null, threshold: [0, 0.2] }
    );

    observer.observe(section);

    return () => {
      active = false;
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
      ro.disconnect();
      swayTweenL?.kill();
      swayTweenR?.kill();
    };
  }, [scrollRoot]);

  return (
    <section
      ref={sectionRef}
      className="thankyou-section-exact"
      aria-label="Thank you from Nilesh & Anita and the Patidar family"
    >
      {/* Complete bespoke Thank You artwork with all Nilesh & Anita / Patidar family details */}
      <div className="thankyou-artwork-wrap">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/cards/kundan-card1/thankyou-final-nilesh-complete.jpg"
          alt="Thank you for your love and blessings. Our celebration will not be complete without you. With love, Nilesh & Anita & the Patidar family. Most welcome To My Brother Wedding By - Varsha Patidar. Mob: 8000723412. Gada Eklingji, Tehsil - Aspur, Dist. Dungarpur, Rajasthan"
          className="thankyou-bg"
          draggable={false}
        />

        {/* Invisible accessible tap target over the baked Mob: 8000723412 pill */}
        <a
          href="tel:8000723412"
          aria-label="Call 8000723412"
          className="thankyou-phone-hotspot"
        />

        {/* Extra flower petals sweeping in from left and right */}
        <canvas
          ref={canvasRef}
          className="thankyou-side-petals"
          aria-hidden="true"
        />

        {/* Floral clusters sliding in from the left & right edges */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={leftFlowerRef}
          src="/cards/kundan-card1/flower-cluster.png"
          alt=""
          className="thankyou-corner-flower thankyou-flower-left"
          aria-hidden="true"
          draggable={false}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={rightFlowerRef}
          src="/cards/kundan-card1/flower-cluster.png"
          alt=""
          className="thankyou-corner-flower thankyou-flower-right"
          aria-hidden="true"
          draggable={false}
        />
      </div>
    </section>
  );
}
