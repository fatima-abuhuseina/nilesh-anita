"use client";

import React, { useEffect, useState } from "react";

const TARGET_ISO = "2027-02-10T08:00:00+05:30";

interface TimeLeft {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
}

// Measured inside countdown-plaque-cutout.png (809 x 484)
const ARCH_WINDOWS = [
  { key: "days", label: "DAYS", left: "11.99%", width: "14.34%" },
  { key: "hours", label: "HOURS", left: "32.63%", width: "14.34%" },
  { key: "minutes", label: "MINUTES", left: "53.28%", width: "14.46%" },
  { key: "seconds", label: "SECONDS", left: "74.04%", width: "14.22%" },
] as const;

const PLAQUE_GLITTERS = [
  { top: "10%", left: "50%", size: 13, delay: "0.2s" },
  { top: "24%", left: "6%", size: 11, delay: "1.1s" },
  { top: "24%", left: "94%", size: 11, delay: "1.9s" },
  { top: "91%", left: "6%", size: 10, delay: "0.7s" },
  { top: "91%", left: "94%", size: 10, delay: "2.3s" },
];

function computeTimeLeft(): TimeLeft {
  const diff = Math.max(0, new Date(TARGET_ISO).getTime() - Date.now());
  const d = Math.floor(diff / (1000 * 60 * 60 * 24));
  const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const m = Math.floor((diff / (1000 * 60)) % 60);
  const s = Math.floor((diff / 1000) % 60);
  return {
    days: String(d).padStart(2, "0"),
    hours: String(h).padStart(2, "0"),
    minutes: String(m).padStart(2, "0"),
    seconds: String(s).padStart(2, "0"),
  };
}

export default function CountdownSection() {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      setTimeLeft(computeTimeLeft());
    });
    const id = window.setInterval(() => {
      setTimeLeft(computeTimeLeft());
    }, 1000);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearInterval(id);
    };
  }, []);

  return (
    <section
      className="countdown-section"
      aria-label="Counting down to Our Forever — 10 February 2027"
    >
      {/* Full-width ornate Kundan countdown background */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/cards/kundan-card1/countdown-bg.jpg"
        alt=""
        className="countdown-bg"
        aria-hidden="true"
        draggable={false}
      />

      <div className="countdown-heading sr-only">
        <p>Counting down to</p>
        <h2>Our Forever</h2>
      </div>

      <div className="countdown-plaque-wrap">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/cards/kundan-card1/countdown-plaque-cutout.png"
          alt="Countdown plaque"
          className="countdown-plaque-img"
          draggable={false}
        />

        {/* Delicate glitters on the Kundan crown and corner roses */}
        {PLAQUE_GLITTERS.map((g, idx) => (
          <span
            key={idx}
            className="glint-star"
            aria-hidden="true"
            style={{
              top: g.top,
              left: g.left,
              width: `${g.size}px`,
              height: `${g.size}px`,
              animationDelay: g.delay,
            }}
          />
        ))}

        {/* Live sans-serif countdown digits inside the 4 Mughal arches */}
        {ARCH_WINDOWS.map((win) => (
          <div
            key={win.key}
            className="countdown-arch-cell"
            style={{ left: win.left, width: win.width }}
          >
            <span className="countdown-num">
              {timeLeft ? timeLeft[win.key] : "--"}
            </span>
            <span className="countdown-unit">{win.label}</span>
          </div>
        ))}
      </div>

      <p className="countdown-foot">Until we say &ldquo;I do&rdquo;</p>
    </section>
  );
}
