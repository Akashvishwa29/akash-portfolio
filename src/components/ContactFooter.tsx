import { PROFILE } from "@/data/portfolio";
import { HeroNeuralOrb } from "./webgl/HeroNeuralOrb";

export function ContactFooter() {
  return (
    <footer id="contact" data-vfx-anchor className="shell contact">
      <div className="contact-art"><HeroNeuralOrb closing /></div>
      <div className="contact-copy">
        <p className="eyebrow">Contact</p>
        <h2>Find me<br />on GitHub.</h2>
        <p>Browse my repositories or start a conversation about an AI engineering project.</p>
        <div className="actions"><a className="action action-primary" href={PROFILE.githubUrl} target="_blank" rel="noreferrer">@{PROFILE.githubHandle}</a></div>
      </div>
      <div className="hero-rail"><span>Akash Vishwakarma</span><a href="#home">Back to top</a></div>
    </footer>
  );
}
