"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, Printer, X } from "lucide-react";
import { PROFILE, PROJECTS } from "@/data/portfolio";

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
}

export function ResumeModal({ open, onClose }: ResumeModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.25 }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[var(--border-subtle)] bg-[#0b1015] p-6 text-slate-100 shadow-2xl sm:p-8"
          >
            {/* Header */}
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-6">
              <div>
                <p className="font-mono text-xs uppercase tracking-widest text-emerald-400">
                  Verified GitHub Resume
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold sm:text-3xl">
                  {PROFILE.name}
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  {PROFILE.education.degree} ({PROFILE.education.semester}) · {PROFILE.education.institution}
                </p>
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1.5 font-mono text-xs text-sky-400 hover:underline"
                >
                  github.com/{PROFILE.githubHandle}
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium hover:border-emerald-400/50"
                >
                  <Printer className="h-3.5 w-3.5 text-emerald-400" />
                  Print / PDF
                </button>
                <button
                  onClick={onClose}
                  aria-label="Close resume"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 hover:bg-white/10"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Projects */}
            <div className="mt-6 space-y-5">
              <h3 className="font-mono text-xs uppercase tracking-widest text-slate-400">
                Key Engineering Projects
              </h3>
              {PROJECTS.map((project) => (
                <div
                  key={project.id}
                  className="rounded-2xl border border-white/10 bg-white/[0.02] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-display text-base font-semibold text-white">
                      {project.name} —{" "}
                      <span className="font-normal text-slate-400">{project.tagline}</span>
                    </h4>
                    <span className="rounded-full bg-emerald-400/15 px-2.5 py-0.5 font-mono text-[11px] text-emerald-300">
                      {project.status}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {project.description}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {project.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[11px] text-slate-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Skills */}
            <div className="mt-6 border-t border-white/10 pt-6">
              <h3 className="font-mono text-xs uppercase tracking-widest text-slate-400">
                Technical Stack
              </h3>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {Object.entries(PROFILE.skills).map(([group, items]) => (
                  <div key={group} className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
                    <div className="text-xs font-semibold text-emerald-400">{group}</div>
                    <div className="mt-1.5 text-xs leading-relaxed text-slate-300">
                      {items.join(" · ")}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
