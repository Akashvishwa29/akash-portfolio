import { PROFILE } from "@/data/portfolio";

export function AboutSection() {
  return (
    <section id="about" data-vfx-anchor className="shell about">
      <div>
        <p className="eyebrow">Background</p>
        <h2>About me</h2>
        <p className="about-lead">I study Computer Science & Engineering at PW Institute of Innovation. My projects explore where AI fits into a workflow, from finding a moment in a recording to reading a supplier bill.</p>
      </div>
      <div>
        <h3>Technical skills</h3>
        <dl>{Object.entries(PROFILE.skills).map(([field, skills]) => (
          <div key={field}><dt>{field}</dt><dd>{skills.join(" · ")}</dd></div>
        ))}</dl>
      </div>
    </section>
  );
}
