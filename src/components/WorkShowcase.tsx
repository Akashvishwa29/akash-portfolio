"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Maximize2, X } from "lucide-react";
import { PROJECTS, type ProjectData } from "@/data/portfolio";

gsap.registerPlugin(ScrollTrigger);

export function WorkShowcase() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [preview, setPreview] = useState<ProjectData>();

  useEffect(() => {
    if (preview && !dialog.current?.open) dialog.current?.showModal();
  }, [preview]);

  return (
    <section id="work" className="shell work">
      <header className="work-heading">
        <p className="eyebrow">Portfolio</p>
        <h2>Selected work</h2>
      </header>
      {PROJECTS.map((project) => <ProjectSequence key={project.id} project={project} onExpand={() => setPreview(project)} />)}
      <div className="repository-index">
        <h3>More on GitHub</h3>
        <div>
          <a href="https://github.com/Akashvishwa29/open-source-pw-ioi-batch-1">PW IOI Program Tracker</a>
          <p>A collaborative student and faculty portal for attendance, assignments and course materials.</p>
        </div>
      </div>
      <dialog aria-label="Project application screenshot" ref={dialog} className="project-dialog" onClose={() => setPreview(undefined)} onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}>
        {preview && <>
          <header><h3>{preview.name}</h3><button onClick={() => dialog.current?.close()} aria-label="Close screenshot"><X size={20} /></button></header>
          <Image src={preview.screenshot} width={1440} height={900} alt={`${preview.name} application`} />
        </>}
      </dialog>
    </section>
  );
}

function ProjectSequence({ project, onExpand }: { project: ProjectData; onExpand: () => void }) {
  const row = useRef<HTMLElement>(null);

  useEffect(() => {
    const article = row.current;
    if (!article) return;
    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
      const update = ({ progress }: ScrollTrigger) => {
        const travel = 1 - Math.pow(1 - progress, 2);
        const visibility = Math.min(1, progress * 1.9);
        article.style.setProperty("--scene-progress", String(travel));
        article.style.setProperty("--flight-opacity", String(visibility));
        article.style.setProperty("--flight-remaining", String(1 - travel));
      };
      const trigger = ScrollTrigger.create({
        trigger: article,
        start: "top 95%",
        end: "top 37%",
        onUpdate: update,
        onRefresh: update,
      });
      update(trigger);
      article.dataset.flight = "";

      return () => {
        trigger.kill();
        delete article.dataset.flight;
        article.style.removeProperty("--scene-progress");
        article.style.removeProperty("--flight-opacity");
        article.style.removeProperty("--flight-remaining");
      };
    });

    return () => media.revert();
  }, []);

  return (
    <article data-vfx-anchor ref={row} className="sequence" id={`project-${project.id}`}>
      <div className="sequence-layout">
        <div className="sequence-copy">
          <p className="eyebrow"><span>{project.index}</span> / {project.tagline}</p>
          <h3>{project.name}</h3>
          <p>{project.description}</p>
          <div className="actions">
            <a className="action" href={project.githubUrl} target="_blank" rel="noreferrer">Source code</a>
            {project.liveUrl && <a className="action action-primary" href={project.liveUrl} target="_blank" rel="noreferrer">Live demo</a>}
          </div>
        </div>
        <figure className="sequence-frame">
          <figcaption><span>{project.name} <span className="frame-divider">/</span> Application capture</span><span>{project.status}</span></figcaption>
          <button className="sequence-image" onClick={onExpand} aria-label={`Enlarge ${project.name} screenshot`}>
            <Image src={project.screenshot} width={1440} height={900} sizes="(max-width: 850px) 94vw, 65vw" alt={`${project.name} application screenshot`} />
            <span className="inspect-icon"><Maximize2 size={17} /></span>
          </button>
          <div className="sequence-meter" aria-hidden="true" />
        </figure>
      </div>
    </article>
  );
}
