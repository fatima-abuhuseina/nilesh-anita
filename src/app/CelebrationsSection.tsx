"use client";

import React, { useEffect, useMemo, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MapPin } from "lucide-react";

interface CelebrationsSectionProps {
  scrollRoot?: HTMLElement | null;
}

const toPolygon = (pts: [number, number][]) =>
  `polygon(${pts.map(([x, y]) => `${x.toFixed(3)}% ${y.toFixed(3)}%`).join(",")})`;

const smoothstep = (t: number) => t * t * (3 - 2 * t);
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export default function CelebrationsSection({
  scrollRoot,
}: CelebrationsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  const fanBlades = useMemo(() => {
    const cx = 50.2;
    const cy = 89;
    const pt = (theta: number, r: number): [number, number] => [
      cx + Math.cos(theta) * r,
      cy + (Math.sin(theta) * r * 860) / 515,
    ];
    return Array.from({ length: 14 }, (_, i) => {
      const t0 = Math.PI + (i / 14) * Math.PI;
      const t1 = Math.PI + ((i + 1) / 14) * Math.PI;
      const mid = (t0 + t1) / 2;
      return {
        clipPath: toPolygon([[cx, cy], pt(t0 - 0.019, 130), pt(t1 + 0.019, 130)]),
        angle: (mid * 180) / Math.PI - 270,
      };
    });
  }, []);

  const lotusWedges = useMemo(() => {
    const cx = 48.6;
    const cy = 50.5;
    const pt = (theta: number, r: number): [number, number] => [
      cx + Math.cos(theta) * r,
      cy + (Math.sin(theta) * r * 600) / 515,
    ];
    return Array.from({ length: 12 }, (_, i) => {
      const t0 = (i / 12) * Math.PI * 2;
      const t1 = ((i + 1) / 12) * Math.PI * 2;
      return {
        clipPath: toPolygon([[cx, cy], pt(t0 - 0.02, 125), pt(t1 + 0.02, 125)]),
      };
    });
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    gsap.registerPlugin(ScrollTrigger);

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const occasions = Array.from(
      section.querySelectorAll<HTMLElement>(".occasion")
    );
    const fanContainer = section.querySelector<HTMLElement>(".fan-blades");
    const fanEls = Array.from(
      section.querySelectorAll<HTMLElement>(".fan-blade")
    );
    const lotusEls = Array.from(
      section.querySelectorAll<HTMLElement>(".petal-wedge")
    );

    const applyProgress = (el: HTMLElement, t: number) => {
      const p = smoothstep(clamp01(t / 0.7));
      const copyP = smoothstep(clamp01((t - 0.32) / 0.52));
      const kind = el.dataset.kind;

      if (kind === "scroll") {
        const parchment = el.querySelector(".scroll-parchment");
        const rollerTop = el.querySelector(".roller-top");
        const rollerBot = el.querySelector(".roller-bottom");
        const symbol = el.querySelector(".haldi-symbol-stack");
        if (parchment) {
          gsap.set(parchment, {
            clipPath: `inset(${(1 - p) * 48}% 0 ${(1 - p) * 48}% 0)`,
            scaleY: 0.98 + 0.02 * p,
          });
        }
        if (rollerTop) {
          gsap.set(rollerTop, {
            x: 0,
            xPercent: -50,
            yPercent: -50,
            y: -p * 88,
          });
        }
        if (rollerBot) {
          gsap.set(rollerBot, {
            x: 0,
            xPercent: -50,
            yPercent: -50,
            y: p * 88,
          });
        }
        if (symbol) {
          gsap.set(symbol, { opacity: p, scale: 0.72 + 0.28 * p });
        }
      } else if (kind === "fan") {
        fanEls.forEach((bladeEl, idx) => {
          const bp = smoothstep(clamp01((t - idx * 0.009) / 0.62));
          gsap.set(bladeEl, {
            rotation: -fanBlades[idx].angle * (1 - bp),
            opacity: 0.9 + 0.1 * bp,
          });
        });
        if (fanContainer) {
          gsap.set(fanContainer, {
            y: (1 - p) * 12,
            scale: 0.92 + 0.08 * p,
          });
        }
      } else if (kind === "mandap") {
        const symbol = el.querySelector(".mandap-emblem");
        if (symbol) {
          gsap.set(symbol, {
            scale: 0.72 + 0.28 * p,
            y: (1 - p) * 20,
            opacity: p,
          });
        }
      } else if (kind === "sangeet") {
        const symbol = el.querySelector(".sangeet-symbol");
        if (symbol) {
          gsap.set(symbol, {
            scale: 0.72 + 0.28 * p,
            y: (1 - p) * 18,
            opacity: p,
          });
        }
      } else if (kind === "lotus") {
        lotusEls.forEach((wedgeEl, idx) => {
          const wp = smoothstep(clamp01((t - idx * 0.018) / 0.58));
          gsap.set(wedgeEl, {
            scale: 0.22 + 0.78 * wp,
            rotation: (1 - wp) * (idx % 2 ? 22 : -22),
            opacity: 0.28 + 0.72 * wp,
          });
        });
        const center = el.querySelector(".lotus-center");
        if (center) {
          gsap.set(center, { scale: 0.75 + 0.25 * p });
        }
      }

      const copy = el.querySelector(".occasion-copy");
      if (copy) {
        gsap.set(copy, { opacity: copyP, y: 22 * (1 - copyP) });
      }
    };

    if (reducedMotion) {
      occasions.forEach((el) => applyProgress(el, 1));
      return;
    }

    const triggers: ScrollTrigger[] = [];
    occasions.forEach((el) => {
      applyProgress(el, 0);
      const st = ScrollTrigger.create({
        trigger: el,
        scroller: scrollRoot ?? window,
        start: "top 94%",
        end: "top 18%",
        onUpdate: (self) => applyProgress(el, self.progress),
        onRefresh: (self) => applyProgress(el, self.progress),
      });
      triggers.push(st);
    });

    const rafId = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      cancelAnimationFrame(rafId);
      triggers.forEach((st) => st.kill());
    };
  }, [scrollRoot, fanBlades]);

  return (
    <section
      ref={sectionRef}
      id="celebrations"
      className="celebrations"
      aria-label="Wedding celebrations"
    >
      <div className="celebration-heading-wrap">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/cards/kundan-card1/events/celebrations-header-nilesh.jpg"
          alt="The Celebrations — 3 to 10 February 2027 · Dungarpur"
          className="celebration-heading-img"
        />
        <p className="celebration-heading-sub">
          3 – 10 February 2027 &nbsp;·&nbsp; Dungarpur
        </p>
      </div>

      {/* 1. गणेश स्थापना / हल्दी (Scroll Unroll with Ganesha & Floral Pearl Emblem) */}
      <article className="occasion haldi" data-kind="scroll">
        <div className="occasion-art scroll-art" aria-hidden="true">
          <div className="scroll-parchment">
            <div className="haldi-symbol-stack">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className="haldi-ganesha-top"
                src="/cards/kundan-card1/ganesha-emblem.png"
                alt=""
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className="haldi-floral-bottom"
                src="/cards/kundan-card1/events/haldi-symbol.webp"
                alt=""
              />
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="roller roller-top"
            src="/cards/kundan-card1/events/roller.webp"
            alt=""
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="roller roller-bottom"
            src="/cards/kundan-card1/events/roller.webp"
            alt=""
          />
        </div>
        <div className="occasion-copy">
          <h3 className="occasion-hindi">गणेश स्थापना / हल्दी</h3>
          <div className="ornament">
            <i />✦<i />
          </div>
          <p className="occasion-day">Wednesday</p>
          <p className="occasion-date">03 February 2027</p>
          <p className="occasion-venue">
            <MapPin className="venue-icon" aria-hidden="true" />
            <span>Gada Eklingji, Aspur, Dungarpur</span>
          </p>
        </div>
      </article>

      {/* 2. बिंदौली (Royal Hand Fan Unfold) */}
      <article className="occasion mehendi bindauli" data-kind="fan">
        <div className="occasion-art fan-art" aria-hidden="true">
          <div className="fan-blades">
            {fanBlades.map((b, i) => (
              <div
                key={i}
                className="fan-blade"
                style={{
                  clipPath: b.clipPath,
                  transformOrigin: "50.2% 89%",
                }}
              />
            ))}
            <div className="fan-hub" />
          </div>
        </div>
        <div className="occasion-copy">
          <h3 className="occasion-hindi">बिंदौली</h3>
          <div className="ornament">
            <i />✦<i />
          </div>
          <p className="occasion-day">Sunday</p>
          <p className="occasion-date">07 February 2027</p>
          <p className="occasion-venue">
            <MapPin className="venue-icon" aria-hidden="true" />
            <span>Gada Eklingji, Aspur, Dungarpur</span>
          </p>
        </div>
      </article>

      {/* 3. मंडप गृहशांति (Sacred Havan Kund, Jasmine Garland & Rice Bowl) */}
      <article className="occasion mandap" data-kind="mandap">
        <div className="occasion-art mandap-art" aria-hidden="true">
          <div className="mandap-emblem">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="occasion-symbol mandap-symbol-img"
              src="/cards/kundan-card1/events/mandap-symbol.png"
              alt=""
            />
          </div>
        </div>
        <div className="occasion-copy">
          <h3 className="occasion-hindi">मंडप गृहशांति</h3>
          <div className="ornament">
            <i />✦<i />
          </div>
          <p className="occasion-day">Monday</p>
          <p className="occasion-date">08 February 2027</p>
          <p className="occasion-venue">
            <MapPin className="venue-icon" aria-hidden="true" />
            <span>Gada Eklingji, Aspur, Dungarpur</span>
          </p>
        </div>
      </article>

      {/* 4. प्रतिभाभोज (Festive Diya & Royal Celebration Symbol) */}
      <article className="occasion sangeet" data-kind="sangeet">
        <div className="occasion-art sangeet-art" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="occasion-symbol sangeet-symbol"
            src="/cards/kundan-card1/events/sangeet-symbol.webp"
            alt=""
          />
        </div>
        <div className="occasion-copy">
          <h3 className="occasion-hindi">प्रतिभाभोज</h3>
          <div className="ornament">
            <i />✦<i />
          </div>
          <p className="occasion-day">Tuesday</p>
          <p className="occasion-date">09 February 2027</p>
          <p className="occasion-venue">
            <MapPin className="venue-icon" aria-hidden="true" />
            <span>Gada Eklingji, Aspur, Dungarpur</span>
          </p>
        </div>
      </article>

      {/* 5. शादी (Blooming Kundan Lotus) */}
      <article className="occasion wedding" data-kind="lotus">
        <div className="occasion-art lotus-art" aria-hidden="true">
          <div className="lotus-petals">
            {lotusWedges.map((w, i) => (
              <div
                key={i}
                className="petal-wedge"
                style={{
                  clipPath: w.clipPath,
                  transformOrigin: "48.6% 50.5%",
                }}
              />
            ))}
          </div>
          <div className="lotus-center" />
        </div>
        <div className="occasion-copy">
          <h3 className="occasion-hindi">शादी</h3>
          <div className="ornament">
            <i />✦<i />
          </div>
          <p className="occasion-day">Wednesday</p>
          <p className="occasion-date">10 February 2027</p>
          <p className="occasion-time">Baraat Departure: 8:00 AM</p>
          <p className="occasion-venue occasion-venue-long">
            <MapPin className="venue-icon" aria-hidden="true" />
            <span>
              The wedding procession will leave at 8 o&apos;clock from Gada
              Eklingji, Aspur, Dungarpur to Galiyana, Dungarpur, Rajasthan
            </span>
          </p>
        </div>
      </article>
    </section>
  );
}
