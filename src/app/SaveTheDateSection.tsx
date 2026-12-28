"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { animate } from "framer-motion";

// Heart path centered at (0, 0) in 941x1672 SVG coordinates
const HEART_PATH_LOCAL =
  "M 0 -23 C 14.5 -40, 37.5 -30, 36.5 -9 C 35.5 8, 16.5 21, 0 35 C -16.5 21, -35.5 8, -36.5 -9 C -37.5 -30, -14.5 -40, 0 -23 Z";

// Measured calendar date centers in 941x1672 coordinates:
// Feb 3 (WED - Ganesh Sthapna / Haldi), Feb 7 (SUN - Bindauli),
// Feb 8 (MON - Mandap Grahshanti), Feb 9 (TUE - Pratibha Bhoj),
// Feb 10 (WED - Wedding / Shaadi)
const DATE_WAYPOINTS = [
  { x: 470, y: 970, label: "3 Feb" },
  { x: 213.5, y: 1032, label: "7 Feb" },
  { x: 299, y: 1032, label: "8 Feb" },
  { x: 384.5, y: 1032, label: "9 Feb" },
  { x: 470, y: 1032, label: "10 Feb" },
];

// Measured golden embroidery hoop ellipse (cx=457, cy=1070, rx=377, ry=372)
const HOOP_RING_PATH =
  "M 457 698 A 377 372 0 1 1 456.9 698 Z";

// Twinkling golden glitters placed right on the embroidery hoop rim and top screw
const HOOP_GLITTERS = [
  { x: 470, y: 668, size: 11, delay: 0.0 },
  { x: 696, y: 785, size: 10, delay: 0.5 },
  { x: 830, y: 1020, size: 12, delay: 1.1 },
  { x: 752, y: 1308, size: 10, delay: 1.7 },
  { x: 465, y: 1442, size: 12, delay: 2.2 },
  { x: 185, y: 1326, size: 10, delay: 0.8 },
  { x: 84, y: 1046, size: 11, delay: 1.4 },
  { x: 204, y: 794, size: 10, delay: 2.5 },
  { x: 398, y: 676, size: 9, delay: 1.9 },
  { x: 542, y: 682, size: 9, delay: 0.3 },
];

interface SaveTheDateSectionProps {
  /** Scroll container element (e.g. .stage) if scrolling happens inside a container */
  scrollRoot?: HTMLElement | null;
}

export default function SaveTheDateSection({
  scrollRoot,
}: SaveTheDateSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const moverRef = useRef<SVGGElement>(null);
  const heartPulseRef = useRef<SVGGElement>(null);
  const shineAuraRef = useRef<SVGCircleElement>(null);
  const sparklesGroupRef = useRef<SVGGElement>(null);
  const ringSweepRef = useRef<SVGPathElement>(null);
  const hoopShimmerRef = useRef<SVGPathElement>(null);
  const hoopGlittersRef = useRef<(SVGGElement | null)[]>([]);

  useEffect(() => {
    const section = sectionRef.current;
    const mover = moverRef.current;
    const heartPulse = heartPulseRef.current;
    const shineAura = shineAuraRef.current;
    const sparklesGroup = sparklesGroupRef.current;
    const ringSweep = ringSweepRef.current;
    const hoopShimmer = hoopShimmerRef.current;
    if (
      !section ||
      !mover ||
      !heartPulse ||
      !shineAura ||
      !sparklesGroup ||
      !ringSweep
    ) {
      return;
    }

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const finalPt = DATE_WAYPOINTS[DATE_WAYPOINTS.length - 1];
    const sweepLen = ringSweep.getTotalLength();
    gsap.set(ringSweep, {
      strokeDasharray: `${sweepLen * 0.28} ${sweepLen}`,
      strokeDashoffset: sweepLen,
      opacity: 0,
    });

    if (reducedMotion) {
      gsap.set(mover, { x: finalPt.x, y: finalPt.y, opacity: 1, scale: 1 });
      gsap.set(shineAura, { opacity: 0.65, scale: 1, transformOrigin: "0px 0px" });
      gsap.set(sparklesGroup, { opacity: 0.9, scale: 1, transformOrigin: "0px 0px" });
      return;
    }

    let isShining = false;
    let heartbeatCtrl: ReturnType<typeof animate> | null = null;
    let shineTween: gsap.core.Timeline | null = null;
    let hoopTween: gsap.core.Tween | null = null;
    const glitterTweens: gsap.core.Timeline[] = [];
    let rafId = 0;

    // Subtle continuous golden shine gliding around the Save the Date embroidery hoop
    if (hoopShimmer) {
      const hoopLen = hoopShimmer.getTotalLength();
      gsap.set(hoopShimmer, {
        strokeDasharray: `${hoopLen * 0.14} ${hoopLen * 0.86}`,
        strokeDashoffset: 0,
      });
      hoopTween = gsap.to(hoopShimmer, {
        strokeDashoffset: -hoopLen,
        duration: 5.5,
        repeat: -1,
        ease: "none",
      });
    }

    // Staggered precious glitters along the Save the Date ring
    HOOP_GLITTERS.forEach((g, idx) => {
      const el = hoopGlittersRef.current[idx];
      if (!el) return;
      gsap.set(el, {
        opacity: 0,
        scale: 0.2,
        rotation: 0,
        transformOrigin: `${g.x}px ${g.y}px`,
      });
      const tl = gsap.timeline({ repeat: -1, repeatDelay: 1.4, delay: g.delay });
      tl.to(el, {
        opacity: 1,
        scale: 1.15,
        rotation: 28,
        duration: 0.55,
        ease: "power2.out",
      }).to(el, {
        opacity: 0,
        scale: 0.2,
        rotation: 65,
        duration: 0.75,
        ease: "power2.in",
      });
      glitterTweens.push(tl);
    });

    const startFinalShine = () => {
      if (isShining) return;
      isShining = true;

      // Golden aura + multi-sparkle twinkle + metallic glint sweep on 13 February
      shineTween?.kill();
      shineTween = gsap.timeline({ repeat: -1, repeatDelay: 0.9 });
      shineTween
        .fromTo(
          shineAura,
          { opacity: 0, scale: 0.55, transformOrigin: "0px 0px" },
          { opacity: 0.85, scale: 1.15, duration: 0.45, ease: "power2.out" },
          0
        )
        .to(
          shineAura,
          { opacity: 0.42, scale: 0.95, duration: 0.75, ease: "sine.inOut" },
          0.45
        )
        .fromTo(
          sparklesGroup,
          { opacity: 0, scale: 0.4, rotation: -20, transformOrigin: "0px 0px" },
          { opacity: 1, scale: 1.08, rotation: 10, duration: 0.48, ease: "back.out(2)" },
          0.06
        )
        .to(
          sparklesGroup,
          { opacity: 0.3, scale: 0.82, rotation: 28, duration: 0.72, ease: "sine.inOut" },
          0.54
        )
        .fromTo(
          ringSweep,
          { strokeDashoffset: sweepLen, opacity: 0 },
          {
            strokeDashoffset: -sweepLen * 0.35,
            opacity: 0.95,
            duration: 0.85,
            ease: "power1.inOut",
          },
          0.05
        )
        .to(ringSweep, { opacity: 0, duration: 0.25 }, 0.72);

      // Gentle heartbeat on 13
      heartbeatCtrl?.stop();
      heartbeatCtrl = animate(
        heartPulse,
        { scale: [1, 1.075, 1, 1.045, 1] },
        {
          duration: 0.95,
          repeat: Infinity,
          repeatDelay: 1.6,
          ease: "easeInOut",
        }
      );
    };

    const stopFinalShine = () => {
      if (!isShining) return;
      isShining = false;
      shineTween?.kill();
      shineTween = null;
      heartbeatCtrl?.stop();
      heartbeatCtrl = null;
      gsap.to([shineAura, sparklesGroup, ringSweep], {
        opacity: 0,
        duration: 0.18,
        overwrite: true,
      });
      gsap.set(heartPulse, { scale: 1 });
    };

    const smoothstep = (t: number) => t * t * (3 - 2 * t);

    const updateFromScroll = () => {
      rafId = 0;
      const rect = section.getBoundingClientRect();
      const rootRect = scrollRoot
        ? scrollRoot.getBoundingClientRect()
        : {
            top: 0,
            bottom: window.innerHeight,
            height: window.innerHeight,
          };

      // Progress 0 when top enters lower 24% of scroll viewport;
      // Progress 1 when section reaches near-bottom/resting position (always reachable on last section)
      const startTop =
        rootRect.bottom - Math.min(rect.height * 0.28, rootRect.height * 0.24);
      const endTop = Math.min(
        startTop - 120,
        rootRect.bottom - rect.height + 24
      );
      const rawP = (startTop - rect.top) / (startTop - endTop);
      const p = Math.max(0, Math.min(1, rawP));

      // Travel across waypoints during p = 0 .. 0.86, then lock & shine on 13 for p >= 0.86
      const travelEnd = 0.86;
      const travelP = Math.min(1, p / travelEnd);
      const segCount = DATE_WAYPOINTS.length - 1;
      const scaled = travelP * segCount;
      const segIdx = Math.min(segCount - 1, Math.floor(scaled));
      const segT = smoothstep(scaled - segIdx);

      const a = DATE_WAYPOINTS[segIdx];
      const b = DATE_WAYPOINTS[segIdx + 1];
      const x = a.x + (b.x - a.x) * segT;
      // Gentle playful hop arc between dates
      const hopLift = travelP < 1 ? Math.sin(segT * Math.PI) * 16 : 0;
      const y = a.y + (b.y - a.y) * segT - hopLift;
      const tilt = travelP < 1 ? Math.sin(segT * Math.PI) * 6 : 0;
      const enterAlpha = Math.min(1, p / 0.1);
      const enterScale = 0.84 + 0.16 * Math.min(1, p / 0.14);

      gsap.set(mover, {
        x,
        y,
        rotation: tilt,
        opacity: enterAlpha,
        scale: enterScale,
        transformOrigin: "0px 0px",
      });

      if (p >= travelEnd) {
        startFinalShine();
      } else {
        stopFinalShine();
      }
    };

    const scheduleUpdate = () => {
      if (!rafId) rafId = requestAnimationFrame(updateFromScroll);
    };

    const targetScroll: HTMLElement | Window = scrollRoot ?? window;
    targetScroll.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });
    updateFromScroll();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      targetScroll.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      shineTween?.kill();
      hoopTween?.kill();
      glitterTweens.forEach((t) => t.kill());
      heartbeatCtrl?.stop();
    };
  }, [scrollRoot]);

  return (
    <section
      ref={sectionRef}
      className="save-date-section"
      aria-label="Save the Date — 10 February 2027"
    >
      {/* Full-width static Save the Date background */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/cards/kundan-card1/save-the-date.jpg"
        alt="Save the Date — February 2027"
        className="save-date-bg"
      />

      {/* Pixel-locked SVG overlay (941x1672) */}
      <svg
        viewBox="0 0 941 1672"
        className="save-date-overlay"
        aria-hidden="true"
      >
        <defs>
          {/* Subtle fabric indentation & thread depth */}
          <filter
            id="threadShadow"
            x="-35%"
            y="-35%"
            width="170%"
            height="170%"
          >
            <feDropShadow
              dx="0.8"
              dy="1.6"
              stdDeviation="1.2"
              floodColor="#471012"
              floodOpacity="0.34"
            />
          </filter>

          {/* Golden shine aura */}
          <radialGradient id="goldenShineAura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF5C4" stopOpacity="0.85" />
            <stop offset="45%" stopColor="#F3C767" stopOpacity="0.36" />
            <stop offset="100%" stopColor="#E6AE45" stopOpacity="0" />
          </radialGradient>

          {/* Golden shimmer stroke gradient */}
          <linearGradient id="goldGlintGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFF9DF" />
            <stop offset="50%" stopColor="#F4CA69" />
            <stop offset="100%" stopColor="#FFF2B8" />
          </linearGradient>

          {/* Golden shimmer gradient for embroidery hoop ring */}
          <linearGradient id="hoopGoldShimmer" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFBE2" stopOpacity="0" />
            <stop offset="45%" stopColor="#FFF7C8" stopOpacity="0.92" />
            <stop offset="55%" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="100%" stopColor="#F4C768" stopOpacity="0" />
          </linearGradient>

          {/* Sparkle glow */}
          <filter
            id="sparkleGlow"
            x="-80%"
            y="-80%"
            width="260%"
            height="260%"
          >
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Golden sheen gliding around the Save the Date embroidery hoop ring */}
        <path
          ref={hoopShimmerRef}
          d={HOOP_RING_PATH}
          fill="none"
          stroke="url(#hoopGoldShimmer)"
          strokeWidth="6.5"
          strokeLinecap="round"
          filter="url(#sparkleGlow)"
          opacity="0.72"
        />

        {/* Precious diamond glitters around the Save the Date hoop ring */}
        <g filter="url(#sparkleGlow)">
          {HOOP_GLITTERS.map((g, idx) => (
            <g
              key={idx}
              ref={(el) => {
                hoopGlittersRef.current[idx] = el;
              }}
            >
              <path
                d={`M ${g.x} ${g.y - g.size} C ${g.x} ${g.y - g.size * 0.35} ${g.x + g.size * 0.35} ${g.y} ${g.x + g.size} ${g.y} C ${g.x + g.size * 0.35} ${g.y} ${g.x} ${g.y + g.size * 0.35} ${g.x} ${g.y + g.size} C ${g.x} ${g.y + g.size * 0.35} ${g.x - g.size * 0.35} ${g.y} ${g.x - g.size} ${g.y} C ${g.x - g.size * 0.35} ${g.y} ${g.x} ${g.y - g.size * 0.35} ${g.x} ${g.y - g.size} Z`}
                fill="#FFF3B8"
              />
              <circle cx={g.x} cy={g.y} r="1.9" fill="#FFFFFF" />
            </g>
          ))}
        </g>

        {/* Scroll-driven heart group (origin at 0,0 -> translated to calendar dates) */}
        <g ref={moverRef}>
          {/* Golden shine aura behind 13 February */}
          <circle
            ref={shineAuraRef}
            cx="0"
            cy="2"
            r="56"
            fill="url(#goldenShineAura)"
            opacity="0"
          />

          {/* Heartbeat wrapper */}
          <g ref={heartPulseRef} style={{ transformOrigin: "0px 0px" }}>
            <g filter="url(#threadShadow)">
              {/* Fabric groove under-stitch */}
              <path
                d={HEART_PATH_LOCAL}
                fill="none"
                stroke="rgba(68, 14, 16, 0.28)"
                strokeWidth="5.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Primary dark-red embroidery stitches */}
              <path
                d={HEART_PATH_LOCAL}
                fill="none"
                stroke="#7B1318"
                strokeWidth="4.2"
                strokeDasharray="7.5 3.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Twisted thread highlight */}
              <path
                d={HEART_PATH_LOCAL}
                fill="none"
                stroke="#B63A40"
                strokeWidth="1.5"
                strokeDasharray="7.5 3.6"
                strokeDashoffset="1"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.72"
              />
            </g>

            {/* Golden glint sweep along the stitched heart on final landing */}
            <path
              ref={ringSweepRef}
              d={HEART_PATH_LOCAL}
              fill="none"
              stroke="url(#goldGlintGrad)"
              strokeWidth="4.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#sparkleGlow)"
            />
          </g>

          {/* Delicate golden sparkles shining on 13 February */}
          <g ref={sparklesGroupRef} filter="url(#sparkleGlow)" opacity="0">
            {/* Top-right main 4-point star */}
            <path
              d="M 32 -42 C 32 -35 37 -30 44 -30 C 37 -30 32 -25 32 -18 C 32 -25 27 -30 20 -30 C 27 -30 32 -35 32 -42 Z"
              fill="#F7D87C"
            />
            <circle cx="32" cy="-30" r="2" fill="#FFFDF2" />

            {/* Top-left accent star */}
            <path
              d="M -31 -34 C -31 -30 -28 -27 -24 -27 C -28 -27 -31 -24 -31 -20 C -31 -24 -34 -27 -38 -27 C -34 -27 -31 -30 -31 -34 Z"
              fill="#FCE59B"
            />

            {/* Bottom-right tiny twinkle */}
            <path
              d="M 28 24 C 28 27 30 29 33 29 C 30 29 28 31 28 34 C 28 31 26 29 23 29 C 26 29 28 27 28 24 Z"
              fill="#F7D87C"
            />
          </g>
        </g>
      </svg>
    </section>
  );
}
