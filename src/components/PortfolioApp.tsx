"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TopographicBackground } from "@/components/webgl/TopographicBackground";
import { ScrollParticleField } from "@/components/webgl/ScrollParticleField";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { WorkShowcase } from "@/components/WorkShowcase";
import { AboutSection } from "@/components/AboutSection";
import { ContactFooter } from "@/components/ContactFooter";
import { AskAkashWidget } from "@/components/AskAkashWidget";
import { ResumeModal } from "@/components/ResumeModal";

gsap.registerPlugin(ScrollTrigger);

export function PortfolioApp() {
  const [isLight, setIsLight] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    const lenis = new Lenis({
      duration: 0.74,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const handleToggleTheme = useCallback(() => {
    setIsLight((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("light", next);
      return next;
    });
  }, []);

  const handleNavigate = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: -40 });
    } else {
      el.scrollIntoView({ behavior: "instant" });
    }
  }, []);

  return (
    <div className="relative min-h-screen selection:bg-emerald-400/30 selection:text-emerald-200">

      <TopographicBackground isLight={isLight} />
      <ScrollParticleField />
      <Navbar
        isLight={isLight}
        onToggleTheme={handleToggleTheme}
        onNavigate={handleNavigate}
      />

      <main className="relative z-10">
        <HeroSection
          onExploreWork={() => handleNavigate("work")}
          onOpenResume={() => setResumeOpen(true)}
        />
        <WorkShowcase />
        <AboutSection />
      </main>

      <ContactFooter />

      <AskAkashWidget onNavigate={handleNavigate} />

      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
    </div>
  );
}
