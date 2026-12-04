"use client";

import { Moon, Sun } from "lucide-react";

const sections = ["work", "about", "contact"];

export function Navbar({ isLight, onToggleTheme, onNavigate }: {
  isLight: boolean;
  onToggleTheme: () => void;
  onNavigate: (id: string) => void;
}) {
  return (
    <header className="floating-nav">
      <nav aria-label="Main navigation">
        <a href="#home" className="wordmark" aria-label="Akash Vishwakarma, home" onClick={(event) => { event.preventDefault(); onNavigate("home"); }}>AV.</a>
        {sections.map((section) => (
          <a key={section} href={`#${section}`} onClick={(event) => { event.preventDefault(); onNavigate(section); }}>{section}</a>
        ))}
        <button onClick={onToggleTheme} aria-label={isLight ? "Switch to dark theme" : "Switch to light theme"}>{isLight ? <Moon size={17} /> : <Sun size={17} />}</button>
      </nav>
    </header>
  );
}
