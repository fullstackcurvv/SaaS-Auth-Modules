// ─────────────────────────────────────────────────────────────────────────────
// Component: ImageSlider
// Pattern:   Custom — AnimatePresence + dot navigation + Framer Motion transitions
// Used in:   SignupPage left panel (desktop)
// ─────────────────────────────────────────────────────────────────────────────
"use client";

import React, { useState, useEffect, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface SlideContent {
  imageUrl:    string;
  headline:    string;
  subheadline: string;
}

interface ImageSliderProps {
  slides:    SlideContent[];
  interval?: number; // milliseconds between auto-advance
  className?: string;
}

const slideVariants = {
  enter: { opacity: 0, scale: 1.04 },
  center: { opacity: 1, scale: 1, transition: { duration: 0.7, ease: "easeOut" } },
  exit:  { opacity: 0, scale: 0.97, transition: { duration: 0.4, ease: "easeIn" } },
};

export function ImageSlider({ slides, interval = 4000, className }: ImageSliderProps) {
  const [current, setCurrent] = useState(0);

  const next = useCallback(
    () => setCurrent((prev) => (prev + 1) % slides.length),
    [slides.length]
  );

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(next, interval);
    return () => clearInterval(timer);
  }, [next, interval, slides.length]);

  const slide = slides[current];

  return (
    <div className={cn("relative w-full h-full overflow-hidden", className)}>
      {/* Slides */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          className="absolute inset-0"
        >
          {/* Background image */}
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${slide.imageUrl})` }}
          />
          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

          {/* Text content */}
          <div className="absolute bottom-16 left-8 right-8 text-white">
            <motion.h2
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="text-3xl font-bold mb-2 drop-shadow-lg"
            >
              {slide.headline}
            </motion.h2>
            <motion.p
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.35, duration: 0.5 }}
              className="text-base text-white/85 drop-shadow"
            >
              {slide.subheadline}
            </motion.p>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Dot navigation */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-10">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            aria-label={`Go to slide ${i + 1}`}
            className={cn(
              "w-2 h-2 rounded-full transition-all duration-300",
              i === current
                ? "bg-white w-5"
                : "bg-white/50 hover:bg-white/75"
            )}
          />
        ))}
      </div>
    </div>
  );
}
