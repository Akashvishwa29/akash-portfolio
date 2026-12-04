"use client";

import Image from "next/image";
import { PROFILE } from "@/data/portfolio";
import { ArrowDown, Github } from "lucide-react";

export function HeroSection({ onExploreWork, onOpenResume }: {
  onExploreWork: () => void;
  onOpenResume: () => void;
}) {
  return (
    <section id="home" data-vfx-anchor className="hero shell">
      <div className="hero-grid">
        <div className="hero-copy">
          <p className="eyebrow">AI Engineering <span> / </span> Computer Science</p>
          <h1>Akash<br/><em>Vishwakarma.</em></h1>
          <p className="hero-intro">I build AI tools that turn long videos into shorts, help shopkeepers manage stock, and fit clothes through a webcam.</p>
          <div className="actions">
            <button onClick={onExploreWork} className="action action-primary">Explore projects <ArrowDown size={16} aria-hidden="true" /></button>
            <button onClick={onOpenResume} className="action">Résumé</button>
          </div>
        </div>
        <div className="hero-art">
          <figure className="portrait">
            <Image src={PROFILE.avatarUrl} alt={PROFILE.name} width={460} height={460} priority />
            <figcaption>Akash Vishwakarma</figcaption>
          </figure>
        </div>
      </div>
      <div className="hero-rail"><span>B.Tech · Computer Science & Engineering</span><a href={PROFILE.githubUrl} target="_blank" rel="noreferrer"><Github size={15} aria-hidden="true" /> @{PROFILE.githubHandle}</a></div>
    </section>
  );
}
