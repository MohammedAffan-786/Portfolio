"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface PortfolioLoaderProps {
  onComplete?: () => void;
}

export function PortfolioLoader({ onComplete }: PortfolioLoaderProps) {
  const [progress, setProgress] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      setProgress(100);
      const quickTimer = setTimeout(() => {
        setIsVisible(false);
        onComplete?.();
      }, 150);
      return () => clearTimeout(quickTimer);
    }

    document.body.style.overflow = "hidden";
    window.__lenis?.stop();

    const duration = 4000; // ms for steady 4-second left-to-right fill
    const startTime = performance.now();
    let frameId: number;
    let finishTimer: ReturnType<typeof setTimeout>;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(elapsed / duration, 1);
      // Smooth ease-in-out so the left-to-right fill stays steady across all 4 seconds
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      setProgress(Math.round(eased * 100));

      if (t < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        finishTimer = setTimeout(() => {
          setIsVisible(false);
          document.body.style.overflow = "unset";
          window.__lenis?.start();
          onComplete?.();
        }, 220);
      }
    };

    frameId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(finishTimer);
      document.body.style.overflow = "unset";
      window.__lenis?.start();
    };
  }, [onComplete]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="portfolio-loader"
          initial={{ opacity: 1 }}
          exit={{
            x: "100%",
            opacity: 0,
            transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
          }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-gradient-to-br from-[#f6f9fe] via-[#ffffff] to-[#eef4ff] px-6"
          aria-label="Loading portfolio"
          role="status"
        >
          {/* Ambient light glow behind loader card */}
          <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[320px] rounded-full bg-gradient-to-r from-[#60a5fa]/20 via-[#003e9c]/15 to-[#38bdf8]/20 blur-[100px]" />

          {/* Subtle blueprint grid */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: `linear-gradient(to right, rgba(0, 62, 156, 0.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(0, 62, 156, 0.4) 1px, transparent 1px)`,
              backgroundSize: "48px 48px",
            }}
          />

          {/* Glossy Liquid-Glass Loader Card */}
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="relative w-full max-w-md rounded-[28px] border border-white/95 bg-white/80 backdrop-blur-3xl backdrop-saturate-180 p-7 sm:p-8 shadow-[0_24px_60px_-15px_rgba(0,62,156,0.12),inset_0_1.5px_2px_0_rgba(255,255,255,1)] overflow-hidden"
          >
            {/* Top specular bevel highlight */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-white to-transparent opacity-95" />

            <div className="space-y-5">
              {/* Brand & Percentage Row */}
              <div className="flex items-end justify-between gap-4">
                <div className="space-y-1">
                  <span className="block text-[10px] font-mono font-bold tracking-[0.2em] text-[#003e9c] uppercase">
                    Portfolio
                  </span>
                  <h2 className="text-lg sm:text-xl font-extrabold tracking-wider text-slate-900 uppercase">
                    MOHAMMED AFFAN
                  </h2>
                </div>

                <span className="font-mono text-2xl sm:text-3xl font-extrabold text-[#003e9c] tabular-nums">
                  {progress}%
                </span>
              </div>

              {/* Left-to-Right Progress Track */}
              <div className="relative h-2.5 w-full rounded-full bg-slate-200/70 border border-white/90 overflow-hidden shadow-inner">
                <div
                  className="relative h-full rounded-full bg-gradient-to-r from-[#002b66] via-[#003e9c] to-[#3b82f6] shadow-[0_0_14px_rgba(0,62,156,0.35)] transition-[width] duration-75 ease-out overflow-hidden"
                  style={{ width: `${progress}%` }}
                >
                  {/* Glossy specular sweep inside the bar */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/35 to-transparent animate-shimmer" />
                </div>
              </div>

              {/* Subtle bottom status line */}
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
                <span>Loading experience...</span>
                <span className="text-[#003e9c] font-semibold">
                  {progress < 100 ? "Initializing" : "Ready"}
                </span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
