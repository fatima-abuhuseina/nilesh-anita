"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Draggable } from "gsap/Draggable";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { animate } from "framer-motion";
import SaveTheDateSection from "./SaveTheDateSection";
import CelebrationsSection from "./CelebrationsSection";
import CountdownSection from "./CountdownSection";
import ThankYouSection from "./ThankYouSection";
import AmbientPetals from "./AmbientPetals";
import BackgroundMusic, { BackgroundMusicHandle } from "./BackgroundMusic";
import "./kundan.css";

const PENDANT_SPARKLES = [
  { top: "11%", left: "49%", size: 15, delay: "0s" },
  { top: "24%", left: "26%", size: 12, delay: "0.6s" },
  { top: "26%", left: "73%", size: 13, delay: "1.3s" },
  { top: "43%", left: "13%", size: 14, delay: "2.0s" },
  { top: "44%", left: "86%", size: 12, delay: "0.9s" },
  { top: "66%", left: "28%", size: 13, delay: "1.7s" },
  { top: "64%", left: "72%", size: 14, delay: "2.4s" },
  { top: "91%", left: "50%", size: 12, delay: "1.1s" },
];

const CLASP_SPARKLES = [
  { top: "12%", left: "50%", size: 14, delay: "0.2s" },
  { top: "28%", left: "22%", size: 11, delay: "0.9s" },
  { top: "29%", left: "79%", size: 12, delay: "1.6s" },
  { top: "48%", left: "10%", size: 12, delay: "2.2s" },
  { top: "49%", left: "90%", size: 11, delay: "0.6s" },
  { top: "73%", left: "34%", size: 12, delay: "1.4s" },
  { top: "91%", left: "50%", size: 11, delay: "2.0s" },
];

interface Petal {
  x: number;
  y: number;
  dx: number;
  delay: number;
  r: number;
  phase: number;
  spin: number;
}

export default function KundanCard1Page() {
  const stageRef = useRef<HTMLElement>(null);
  const musicRef = useRef<BackgroundMusicHandle>(null);
  const [stageEl, setStageEl] = useState<HTMLElement | null>(null);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    setStageEl(stage);

    gsap.registerPlugin(Draggable);

    const q = <T extends Element = HTMLElement>(sel: string) =>
      stage.querySelector<T>(sel)!;

    const heroFrame = q<HTMLElement>(".hero-frame");
    const gardenVideo = stage.querySelector<HTMLVideoElement>(".garden-video");
    const gardenPoster = stage.querySelector<HTMLImageElement>(".garden-video-poster");
    const secondSection = q<HTMLElement>(".second");
    const continueBtn = q<HTMLButtonElement>(".continue");
    const cover = q<HTMLDivElement>(".cover");
    const leftPanel = q<HTMLDivElement>(".left");
    const rightPanel = q<HTMLDivElement>(".right");
    const jewelBtn = q<HTMLButtonElement>(".jewel");
    const coverCopy = q<HTMLDivElement>(".cover-copy");
    const instructions = q<HTMLDivElement>(".instructions");
    const replayBtn = q<HTMLButtonElement>(".replay");
    const skipBtn = q<HTMLButtonElement>(".skip");
    const chainsCanvas = q<HTMLCanvasElement>(".chains");
    const chainsCtx = chainsCanvas.getContext("2d")!;
    const gardenCopy = q<HTMLDivElement>(".garden-copy");
    const shineEl = q<HTMLDivElement>(".shine");

    const folioWrap = q<HTMLDivElement>(".folio-wrap");
    const lockZone = q<HTMLDivElement>(".lock-zone");
    const claspBtn = q<HTMLButtonElement>(".clasp");
    const gateLeft = q<HTMLDivElement>(".gate-left");
    const gateRight = q<HTMLDivElement>(".gate-right");
    const railEl = q<HTMLDivElement>(".rail");
    const railStopper = q<HTMLDivElement>(".rail-stopper");
    const sealTrackArrow = q<HTMLSpanElement>(".seal-track-arrow");
    const letterEl = q<HTMLDivElement>(".letter");
    const claspInstruction = q<HTMLDivElement>(".clasp-instruction");
    const folioReplayBtn = q<HTMLButtonElement>(".folio-replay");
    const innerGlow = q<HTMLDivElement>(".inner-glow");
    const petalsCanvas = q<HTMLCanvasElement>(".folio-petals");
    const petalsCtx = petalsCanvas.getContext("2d")!;

    // Set image assets (bespoke Nilesh & Anita silk cover)
    stage.style.setProperty(
      "--silk",
      'url("/cards/kundan-card1/silk-nilesh.jpg")'
    );
    stage.style.setProperty(
      "--garden",
      'url("/cards/kundan-card1/garden.webp")'
    );
    stage.style.setProperty(
      "--letter-paper",
      'url("/cards/kundan-card1/letter-paper.webp")'
    );

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    // ─────────────────── HERO COVER (PULL THE LOTUS) ───────────────────
    let heroW = 0;
    let heroH = 0;
    let dragMaxY = 0;
    let coverProgress = 0;
    let heroOpened = false;
    let heroAnimating = false;
    let heroDragged = false;
    let heroMotion: ReturnType<typeof animate> | null = null;

    const quadBezier = (p0: number, p1: number, p2: number, t: number) =>
      (1 - t) ** 2 * p0 + 2 * (1 - t) * t * p1 + t * t * p2;

    const drawPearl = (
      x: number,
      y: number,
      radius: number,
      highlight: string
    ) => {
      const grad = chainsCtx.createRadialGradient(
        x - radius * 0.28,
        y - radius * 0.35,
        radius * 0.1,
        x,
        y,
        radius
      );
      grad.addColorStop(0, "#fffef6");
      grad.addColorStop(0.22, highlight);
      grad.addColorStop(0.69, "#b08a58");
      grad.addColorStop(1, "#95683b");
      chainsCtx.fillStyle = grad;
      chainsCtx.beginPath();
      chainsCtx.arc(x, y, radius, 0, Math.PI * 2);
      chainsCtx.fill();
    };

    const drawPearlChain = (
      x0: number,
      y0: number,
      x2: number,
      y2: number,
      sag: number,
      step: number,
      pearlR: number
    ) => {
      const cx = (x0 + x2) * 0.5;
      const cy = Math.max(y0, y2) + sag;
      chainsCtx.strokeStyle = "#ac8053";
      chainsCtx.lineWidth = 0.8;
      chainsCtx.beginPath();
      chainsCtx.moveTo(x0, y0);
      chainsCtx.quadraticCurveTo(cx, cy, x2, y2);
      chainsCtx.stroke();

      const count = Math.max(3, Math.ceil(Math.hypot(x2 - x0, y2 - y0) / step) + 2);
      for (let i = 0; i <= count; i++) {
        const t = i / count;
        drawPearl(
          quadBezier(x0, cx, x2, t),
          quadBezier(y0, cy, y2, t),
          pearlR,
          "#fff1d6"
        );
      }
    };

    const renderChains = (p: number) => {
      chainsCtx.clearRect(0, 0, heroW, heroH);
      if (p > 0.88) return;
      const jewelRect = jewelBtn.getBoundingClientRect();
      const heroRect = heroFrame.getBoundingClientRect();
      const attachHalfW = (jewelRect.width || Math.min(heroW * 0.62, 276)) * 0.43;
      const baseCenterY =
        jewelRect.height > 0
          ? jewelRect.top - heroRect.top + jewelRect.height * 0.425 - p * dragMaxY
          : heroH * 0.54;
      const shiftX = heroW * 0.53 * p;
      const startY = baseCenterY - 12;
      const endY = baseCenterY + p * dragMaxY;
      chainsCtx.save();
      chainsCtx.globalAlpha = Math.max(0, 1 - p ** 3 * 1.55);
      for (let i = 0; i < 2; i++) {
        const offset = i * 8;
        const r = i === 0 ? 2.1 : 1.55;
        drawPearlChain(
          -shiftX - 7,
          startY + offset,
          heroW * 0.5 - attachHalfW,
          endY + offset,
          8,
          6.0,
          r
        );
        drawPearlChain(
          heroW + shiftX + 7,
          startY + offset,
          heroW * 0.5 + attachHalfW,
          endY + offset,
          8,
          6.0,
          r
        );
      }
      chainsCtx.restore();
    };

    const setCoverProgress = (p: number, { handle = true } = {}) => {
      coverProgress = p = gsap.utils.clamp(0, 1, p);
      cover.style.setProperty("--p", String(Math.min(1, p * 3)));
      const panelShift = heroW * 0.56 * p;
      const eased = gsap.parseEase("power1.inOut")(p);

      gsap.set(leftPanel, {
        x: -panelShift,
        rotation: -2.6 * p,
        transformOrigin: "left center",
      });
      gsap.set(rightPanel, {
        x: panelShift,
        rotation: 2.6 * p,
        transformOrigin: "right center",
      });
      gsap.set(coverCopy, {
        opacity: Math.max(0, 1 - p * 2.8),
        y: -18 * p,
      });
      gsap.set(instructions, {
        opacity: Math.max(0, 1 - p * 3),
        y: p * 14,
      });
      gsap.set(shineEl, {
        opacity: Math.sin(p * Math.PI) * 0.65,
      });
      gsap.set(gardenCopy, {
        opacity: Math.max(0, (p - 0.35) / 0.65),
        y: (1 - eased) * 18,
      });

      if (handle) {
        gsap.set(jewelBtn, {
          y: p * dragMaxY,
          rotation: 8 * p,
          scale: 1 - 0.14 * p,
          opacity: 1 - Math.max(0, (p - 0.76) / 0.24),
        });
      } else {
        gsap.set(jewelBtn, {
          rotation: 8 * p,
          scale: 1 - 0.14 * p,
          opacity: 1 - Math.max(0, (p - 0.76) / 0.24),
        });
      }

      renderChains(p);
    };

    const resizeHero = () => {
      const rect = heroFrame.getBoundingClientRect();
      heroW = rect.width;
      heroH = rect.height;
      dragMaxY = heroH * 0.22;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      chainsCanvas.width = heroW * dpr;
      chainsCanvas.height = heroH * dpr;
      chainsCanvas.style.width = `${heroW}px`;
      chainsCanvas.style.height = `${heroH}px`;
      chainsCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!heroOpened) {
        jewelDraggable?.applyBounds({ minY: 0, maxY: dragMaxY });
        setCoverProgress(coverProgress);
      }
    };

    const finishHeroOpen = () => {
      heroOpened = true;
      heroAnimating = false;
      cover.inert = true;
      gsap.set(cover, { autoAlpha: 0 });
      musicRef.current?.start();
      if (gardenVideo) {
        gardenVideo.currentTime = 0;
        const hidePoster = () => {
          if (gardenPoster) gsap.set(gardenPoster, { autoAlpha: 0 });
        };
        gardenVideo.addEventListener("playing", hidePoster, { once: true });
        gardenVideo.play().catch(() => {
          hidePoster();
        });
      }
      if (replayBtn) gsap.set(replayBtn, { autoAlpha: 1 });
      stage.style.overflowY = "auto";
      secondSection.inert = false;
      requestAnimationFrame(() => ScrollTrigger.refresh());
      if (continueBtn) {
        gsap.set(continueBtn, { autoAlpha: 1 });
        continueBtn.focus({ preventScroll: true });
      }
    };

    const animateCoverTo = (target: number) => {
      if (heroAnimating || heroOpened) return;
      heroAnimating = true;
      jewelDraggable.disable();
      heroMotion?.stop();
      const start = coverProgress;
      if (target === 1 && navigator.vibrate) navigator.vibrate(12);

      if (reducedMotion) {
        setCoverProgress(target);
        if (target === 1) {
          finishHeroOpen();
        } else {
          heroAnimating = false;
          jewelDraggable.enable();
        }
        return;
      }

      heroMotion = animate(start, target, {
        type: target === 1 ? "tween" : "spring",
        duration: target === 1 ? 0.58 : undefined,
        ease: target === 1 ? [0.2, 0.75, 0.2, 1] : undefined,
        stiffness: 240,
        damping: 25,
        onUpdate: (val) => setCoverProgress(val),
        onComplete: () => {
          setCoverProgress(target);
          if (target === 1) {
            finishHeroOpen();
          } else {
            heroAnimating = false;
            jewelDraggable.enable();
            jewelDraggable.update(true);
          }
        },
      });
    };

    const jewelDraggable = Draggable.create(jewelBtn, {
      type: "y",
      bounds: { minY: 0, maxY: dragMaxY },
      edgeResistance: 0.96,
      minimumMovement: 4,
      inertia: false,
      onPress() {
        heroDragged = false;
        heroMotion?.stop();
      },
      onDrag() {
        heroDragged = true;
        setCoverProgress(this.y / dragMaxY, { handle: false });
      },
      onDragEnd() {
        if (heroDragged) animateCoverTo(coverProgress >= 0.39 ? 1 : 0);
      },
      onClick() {
        if (!heroDragged) animateCoverTo(1);
      },
    })[0];

    resizeHero();

    const onJewelKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        animateCoverTo(1);
      }
    };
    const onSkipClick = () => animateCoverTo(1);
    const onReplayClick = () => {
      if (!heroOpened) return;
      stage.scrollTop = 0;
      stage.style.overflowY = "hidden";
      secondSection.inert = true;
      if (continueBtn) gsap.set(continueBtn, { autoAlpha: 0 });
      heroDragged = false;
      heroAnimating = false;
      heroOpened = false;
      heroMotion?.stop();
      if (gardenVideo) {
        gardenVideo.pause();
        gardenVideo.currentTime = 0;
      }
      if (gardenPoster) gsap.set(gardenPoster, { autoAlpha: 1 });
      cover.inert = false;
      gsap.set(cover, { autoAlpha: 1 });
      if (replayBtn) gsap.set(replayBtn, { autoAlpha: 0 });
      setCoverProgress(0);
      jewelDraggable.enable();
      jewelDraggable.update(true);
      jewelBtn.focus({ preventScroll: true });
    };
    const onContinueClick = () => {
      stage.scrollTo({
        top: heroFrame.offsetHeight,
        behavior: reducedMotion ? "instant" : "smooth",
      });
    };

    jewelBtn.addEventListener("keydown", onJewelKeyDown);
    skipBtn?.addEventListener("click", onSkipClick);
    replayBtn?.addEventListener("click", onReplayClick);
    continueBtn?.addEventListener("click", onContinueClick);

    const heroObserver = new ResizeObserver(resizeHero);
    heroObserver.observe(heroFrame);
    setCoverProgress(0);

    // ─────────────────── SECOND SECTION (SLIDE THE CLASP) ───────────────────
    let slideMaxX = 0;
    let folioProgress = 0;
    let folioOpened = false;
    let folioAnimating = false;
    let folioDragged = false;
    let folioMotion: ReturnType<typeof animate> | null = null;
    let petalTween: gsap.core.Tween | null = null;
    let petals: Petal[] = [];

    const clamp01 = gsap.utils.clamp(0, 1);
    const smoothstep = (t: number) => t * t * (3 - 2 * t);

    const resizeFolio = () => {
      const rect = folioWrap.getBoundingClientRect();
      slideMaxX = rect.width * 0.26;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      petalsCanvas.width = rect.width * dpr;
      petalsCanvas.height = rect.height * dpr;
      petalsCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!folioOpened) {
        claspDraggable?.applyBounds({ minX: 0, maxX: slideMaxX });
        setFolioProgress(folioProgress);
      }
    };

    const setFolioProgress = (p: number, updateClasp = true) => {
      folioProgress = p = clamp01(p);
      const claspEase = smoothstep(clamp01(p / 0.45));
      const gateEase = smoothstep(clamp01((p - 0.31) / 0.69));
      const letterEase = smoothstep(clamp01((p - 0.43) / 0.57));

      if (updateClasp) {
        gsap.set(claspBtn, { x: slideMaxX * clamp01(p / 0.67) });
      }
      gsap.set(claspBtn, {
        rotation: claspEase * 15,
        scale: 1 - claspEase * 0.08,
        opacity: 1 - smoothstep(clamp01((p - 0.67) / 0.26)),
      });
      gsap.set(railEl, {
        x: slideMaxX * claspEase * 0.58,
        y: -10 * claspEase,
        rotation: 5 * claspEase,
        scaleX: 1 - 0.18 * claspEase,
        opacity: 1 - smoothstep(clamp01((p - 0.46) / 0.28)),
      });
      gsap.set(railStopper, { opacity: 1 - claspEase });
      gsap.set(sealTrackArrow, { opacity: 1 - claspEase });
      gsap.set(gateLeft, {
        rotationY: -116 * gateEase,
        x: -11 * gateEase,
        opacity: 1 - smoothstep(clamp01((p - 0.8) / 0.2)),
      });
      gsap.set(gateRight, {
        rotationY: 116 * gateEase,
        x: 11 * gateEase,
        opacity: 1 - smoothstep(clamp01((p - 0.8) / 0.2)),
      });
      gsap.set(letterEl, {
        scale: 0.94 + 0.06 * letterEase,
        y: 11 * (1 - letterEase),
        opacity: letterEase,
      });
      gsap.set(innerGlow, {
        opacity: Math.sin(gateEase * Math.PI) * 0.8,
      });
      gsap.set(claspInstruction, {
        opacity: 1 - smoothstep(clamp01(p * 2)),
        y: 8 * claspEase,
      });
    };

    const launchPetals = () => {
      if (reducedMotion) return;
      petalTween?.kill();
      const w = folioWrap.clientWidth;
      const h = folioWrap.clientHeight;
      petals = Array.from({ length: 24 }, () => ({
        x: w * (0.15 + Math.random() * 0.7),
        y: h * (0.2 + Math.random() * 0.36),
        dx: (Math.random() - 0.5) * 120,
        delay: Math.random() * 0.25,
        r: 3 + Math.random() * 5,
        phase: Math.random() * 6,
        spin: (Math.random() - 0.5) * 9,
      }));
      const state = { v: 0 };
      petalTween = gsap.to(state, {
        v: 1,
        duration: 1.6,
        ease: "none",
        onUpdate: () => {
          const curW = folioWrap.clientWidth;
          const curH = folioWrap.clientHeight;
          petalsCtx.clearRect(0, 0, curW, curH);
          for (const petal of petals) {
            const t = clamp01((state.v - petal.delay) / (1 - petal.delay));
            if (t <= 0 || t >= 1) continue;
            const px =
              petal.x + Math.sin(t * 5 + petal.phase) * 28 + t * petal.dx;
            const py = petal.y - t * 120 + t * t * curH * 0.65;
            const alpha = Math.sin(t * Math.PI) * 0.8;
            petalsCtx.save();
            petalsCtx.translate(px, py);
            petalsCtx.rotate(t * petal.spin + petal.phase);
            petalsCtx.globalAlpha = alpha;
            const grad = petalsCtx.createLinearGradient(-6, -3, 5, 7);
            grad.addColorStop(0, "#f4c8b3");
            grad.addColorStop(0.6, "#bb776f");
            grad.addColorStop(1, "#8f4f4d");
            petalsCtx.fillStyle = grad;
            petalsCtx.beginPath();
            petalsCtx.ellipse(0, 0, petal.r, petal.r * 0.53, 0.35, 0, Math.PI * 2);
            petalsCtx.fill();
            petalsCtx.restore();
          }
        },
        onComplete: () => {
          petalsCtx.clearRect(0, 0, folioWrap.clientWidth, folioWrap.clientHeight);
        },
      });
    };

    const animateFolioTo = (target: number) => {
      if (folioAnimating || folioOpened) return;
      folioAnimating = true;
      claspDraggable.disable();
      folioMotion?.stop();
      if (target === 1 && navigator.vibrate) navigator.vibrate(10);

      const finish = () => {
        setFolioProgress(target);
        if (target === 1) {
          folioOpened = true;
          folioAnimating = false;
          claspDraggable.disable();
          lockZone.inert = true;
          lockZone.style.pointerEvents = "none";
          letterEl.setAttribute("aria-hidden", "false");
          if (folioReplayBtn) {
            gsap.set(folioReplayBtn, { autoAlpha: 1 });
          }
          launchPetals();
          folioReplayBtn?.focus({ preventScroll: true });
        } else {
          folioAnimating = false;
          claspDraggable.enable();
          claspDraggable.update(true);
        }
      };

      if (reducedMotion) {
        finish();
        return;
      }

      folioMotion = animate(folioProgress, target, {
        type: target ? "tween" : "spring",
        duration: target ? 0.84 : undefined,
        ease: target ? [0.22, 0.8, 0.18, 1] : undefined,
        stiffness: 235,
        damping: 27,
        onUpdate: (val) => setFolioProgress(val),
        onComplete: finish,
      });
    };

    const claspDraggable = Draggable.create(claspBtn, {
      type: "x",
      bounds: { minX: 0, maxX: slideMaxX },
      minimumMovement: 4,
      edgeResistance: 1,
      inertia: false,
      onPress() {
        folioDragged = false;
        folioMotion?.stop();
      },
      onDrag() {
        folioDragged = true;
        setFolioProgress((this.x / slideMaxX) * 0.67, false);
      },
      onDragEnd() {
        if (folioDragged) animateFolioTo(folioProgress >= 0.27 ? 1 : 0);
      },
      onClick() {
        if (!folioDragged) animateFolioTo(1);
      },
    })[0];

    resizeFolio();

    const onClaspKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        animateFolioTo(1);
      }
    };
    const onFolioReplayClick = () => {
      if (!folioOpened) return;
      folioDragged = false;
      folioAnimating = false;
      folioOpened = false;
      petalTween?.kill();
      petalsCtx.clearRect(0, 0, folioWrap.clientWidth, folioWrap.clientHeight);
      lockZone.inert = false;
      lockZone.style.pointerEvents = "";
      letterEl.setAttribute("aria-hidden", "true");
      if (folioReplayBtn) {
        gsap.set(folioReplayBtn, { autoAlpha: 0 });
      }
      setFolioProgress(0);
      claspDraggable.enable();
      claspDraggable.update(true);
      claspBtn.focus({ preventScroll: true });
    };

    claspBtn.addEventListener("keydown", onClaspKeyDown);
    folioReplayBtn?.addEventListener("click", onFolioReplayClick);

    const folioObserver = new ResizeObserver(resizeFolio);
    folioObserver.observe(folioWrap);
    setFolioProgress(0);

    return () => {
      heroMotion?.stop();
      folioMotion?.stop();
      petalTween?.kill();
      jewelDraggable?.kill();
      claspDraggable?.kill();
      heroObserver.disconnect();
      folioObserver.disconnect();
      jewelBtn.removeEventListener("keydown", onJewelKeyDown);
      skipBtn?.removeEventListener("click", onSkipClick);
      replayBtn?.removeEventListener("click", onReplayClick);
      continueBtn?.removeEventListener("click", onContinueClick);
      claspBtn.removeEventListener("keydown", onClaspKeyDown);
      folioReplayBtn?.removeEventListener("click", onFolioReplayClick);
    };
  }, []);

  return (
    <div className="kundan-root">
      <BackgroundMusic ref={musicRef} />
      <main id="stage" ref={stageRef} className="stage">
        <AmbientPetals />
        <section className="hero-frame" aria-label="Opening invitation">
          <div className="garden" />
          <video
            className="garden-video"
            src="/cards/kundan-card1/palace-doors.mp4"
            poster="/cards/kundan-card1/palace-doors-first.jpg"
            muted
            playsInline
            preload="auto"
          />
          {/* First curtain frame image shown until video starts playing */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/cards/kundan-card1/palace-doors-first.jpg"
            alt=""
            className="garden-video-poster"
            aria-hidden="true"
          />
          <div className="cover">
            <div className="panel left" />
            <div className="panel right" />
            <div className="shine" />
            <div className="cover-copy sr-only" aria-hidden="true">
              <p className="hindi">शुभ विवाह</p>
              <p className="eyebrow">Together with our families</p>
              <h1>Nilesh &amp; Anita</h1>
              <p className="date">February 10, 2027 · Rajasthan</p>
            </div>
            <canvas className="chains" aria-hidden="true" />
            <div className="jewel-position">
              <button
                type="button"
                className="jewel"
                aria-label="Pull the lotus downward or tap to reveal invitation"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  alt=""
                  id="jewel-img"
                  src="/cards/kundan-card1/jewel-exact-nilesh.png"
                />
                <span className="pendant-sheen" aria-hidden="true" />
                {PENDANT_SPARKLES.map((sp, idx) => (
                  <span
                    key={idx}
                    className="glint-star"
                    aria-hidden="true"
                    style={{
                      top: sp.top,
                      left: sp.left,
                      width: `${sp.size}px`,
                      height: `${sp.size}px`,
                      animationDelay: sp.delay,
                    }}
                  />
                ))}
              </button>
            </div>
            <div className="instructions sr-only" aria-hidden="true">
              <p>Pull the lotus</p>
              <span>to unveil our invitation</span>
              <b className="arrow">↓</b>
            </div>
          </div>
        </section>


        <section
          className="second"
          id="invitation"
          aria-labelledby="section-title"
          inert
        >
          {/* Full-bleed static invitation frame artwork */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/cards/kundan-card1/invitation-bg.jpg"
            alt=""
            className="second-bg"
            aria-hidden="true"
          />

          <div className="section-heading sr-only">
            <p className="eyebrow">With love &amp; blessings</p>
            <h2 id="section-title">
              Our <em>Invitation</em>
            </h2>
          </div>

          <div className="folio-wrap">
            <div className="folio-back">
              <div className="letter" aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  className="letter-floral"
                  id="letter-floral"
                  alt=""
                  src="/cards/kundan-card1/letter-floral.webp"
                />
                <p className="letter-mantra hindi">श्री गणेशाय नमः</p>
                <p className="letter-greeting">Dear family &amp; friends,</p>
                <p className="letter-message">
                  With the blessings of our elders,
                  <br />
                  we warmly invite you to celebrate
                  <br />
                  the wedding of our beloved son.
                </p>
                <div className="letter-rule">
                  <span>✦</span>
                </div>
                <div className="family-row family-row-nilesh">
                  <div>
                    <p className="family-name">Nilesh Patidar</p>
                    <p className="family-label">Son of</p>
                    <p className="hindi-parents">
                      श्री मणिलाल पाटीदार
                      <br />
                      श्रीमती भूरी देवी
                    </p>
                  </div>
                  <em>&amp;</em>
                  <div>
                    <p className="family-name">
                      Anita Patidar
                      <span className="bride-nickname">(Sonal)</span>
                    </p>
                    <p className="family-label">Daughter of</p>
                    <p className="hindi-parents">
                      श्री डायालाल पाटीदार
                      <br />
                      श्रीमती भूरी देवी
                    </p>
                  </div>
                </div>
                <div className="letter-rule">
                  <span>✦</span>
                </div>
                <p className="letter-love">With love &amp; blessings,</p>
                <p className="letter-sign">Patidar Family</p>
              </div>
            </div>

            <div className="gate gate-left">
              <div className="gate-front" />
              <div className="gate-reverse" />
            </div>
            <div className="gate gate-right">
              <div className="gate-front" />
              <div className="gate-reverse" />
            </div>
            <div className="inner-glow" />

            <div className="lock-zone">
              <div className="rail">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/cards/kundan-card1/invitation-rail.png"
                  alt=""
                  className="rail-img"
                  aria-hidden="true"
                />
              </div>
              <div className="rail-stopper" aria-hidden="true" />
              <button
                className="clasp"
                type="button"
                aria-label="Slide the clasp right or tap to open the invitation"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  id="clasp-art"
                  alt=""
                  src="/cards/kundan-card1/invitation-clasp-nilesh.png"
                />
                <span className="pendant-sheen" aria-hidden="true" />
                {CLASP_SPARKLES.map((sp, idx) => (
                  <span
                    key={idx}
                    className="glint-star"
                    aria-hidden="true"
                    style={{
                      top: sp.top,
                      left: sp.left,
                      width: `${sp.size}px`,
                      height: `${sp.size}px`,
                      animationDelay: sp.delay,
                    }}
                  />
                ))}
              </button>
              <span className="seal-track-arrow" aria-hidden="true" />
            </div>

            <canvas className="folio-petals" aria-hidden="true" />
          </div>

          <div className="second-foot">
            <div className="clasp-instruction sr-only" aria-hidden="true">
              <p>Slide to unfold →</p>
              <small>A note from our families</small>
            </div>
          </div>
        </section>

        <SaveTheDateSection scrollRoot={stageEl} />

        <CelebrationsSection scrollRoot={stageEl} />

        <CountdownSection />

        <ThankYouSection scrollRoot={stageEl} />
      </main>
    </div>
  );
}
