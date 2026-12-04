"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, Send, Sparkles, X } from "lucide-react";
import { PROFILE, PROJECTS } from "@/data/portfolio";

interface Message {
  id: string;
  role: "assistant" | "user";
  text: string;
  targetId?: string;
}

const QUICK_PROMPTS = [
  "What is Clipzy AI?",
  "Tell me about Kirana AI",
  "How does Tryons work?",
  "What is Akash's tech stack?",
];

function answerQuery(raw: string): { text: string; targetId?: string } {
  const q = raw.toLowerCase();

  if (q.includes("clipzy")) {
    const p = PROJECTS[0];
    return {
      text: `${p.name} (${p.status}) is a local-first AI video clipping & dual-source comparison studio built with ${p.techStack.slice(0, 5).join(", ")}. It exports 1080×1920 vertical shorts with English, Hindi, and Hinglish captions and has a live demo at ${p.liveUrl}.`,
      targetId: `project-${p.id}`,
    };
  }

  if (q.includes("kirana")) {
    const p = PROJECTS[1];
    return {
      text: `${p.name} (${p.status}) is a voice-first inventory & bill scanner for Indian kirana shops. It supports 4 languages (EN, HI, MR, GU), dual isolated SQLite databases, and a strictly read-only Gemini AI assistant.`,
      targetId: `project-${p.id}`,
    };
  }

  if (q.includes("tryon") || q.includes("anywear") || q.includes("dress")) {
    const p = PROJECTS[2];
    return {
      text: `${p.name} (${p.status}) is a real-time AR virtual try-on studio using 33-keypoint pose tracking, Bézier cloth warping, and spring-mass fabric physics at 30–60 FPS (~35ms latency).`,
      targetId: `project-${p.id}`,
    };
  }

  if (q.includes("skill") || q.includes("stack") || q.includes("tech")) {
    return {
      text: `Akash builds with Python, TypeScript, JavaScript, C++, C, and Java across React, Next.js, FastAPI, Node.js, SQLite, FFmpeg, OpenCV, MLX Whisper, and Google Gemini Multimodal.`,
      targetId: "about",
    };
  }

  if (q.includes("education") || q.includes("college") || q.includes("study") || q.includes("about")) {
    return {
      text: `Akash Vishwakarma is pursuing a ${PROFILE.education.degree} (${PROFILE.education.semester}) at ${PROFILE.education.institution}.`,
      targetId: "about",
    };
  }

  if (q.includes("contact") || q.includes("github") || q.includes("email") || q.includes("linkedin")) {
    return {
      text: `You can explore all of Akash's verified repositories on GitHub at ${PROFILE.githubUrl}. Email and LinkedIn are not publicly listed on his GitHub profile.`,
      targetId: "contact",
    };
  }

  return {
    text: `I can answer questions about Akash's verified GitHub work: Clipzy AI, Kirana AI, Tryons, his B.Tech CSE education at PW IOI, and his tech stack. Try asking about any project!`,
    targetId: "work",
  };
}

export function AskAkashWidget({ onNavigate }: { onNavigate: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Hi! I'm Akash's portfolio assistant. Ask me about Clipzy AI, Kirana AI, Tryons, or his tech stack — powered 100% locally with verified GitHub data.",
    },
  ]);

  const sendPrompt = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const reply = answerQuery(trimmed);

    setMessages((prev) => [
      ...prev,
      { id: `${Date.now()}-u`, role: "user", text: trimmed },
      { id: `${Date.now()}-a`, role: "assistant", text: reply.text, targetId: reply.targetId },
    ]);
    setInput("");
  };

  return (
    <div className="fixed right-4 bottom-4 z-[60] sm:right-6 sm:bottom-6">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.95 }}
            transition={{ duration: 0.22 }}
            className="mb-3 flex h-[430px] w-[min(360px,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#0a0f14]/95 text-slate-100 shadow-[0_24px_70px_rgba(0,0,0,0.65)] backdrop-blur-xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-400">
                  <Bot className="h-4 w-4" />
                </span>
                <div>
                  <div className="font-display text-sm font-semibold">Ask Akash</div>
                  <div className="font-mono text-[10px] text-emerald-400">
                    Local Verified Knowledge · Zero API Cost
                  </div>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                aria-label="Close Ask Akash"
                className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${
                    m.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                      m.role === "user"
                        ? "bg-emerald-400 font-medium text-slate-950"
                        : "border border-white/10 bg-white/[0.04] text-slate-200"
                    }`}
                  >
                    {m.text}
                  </div>
                  {m.targetId && (
                    <button
                      onClick={() => onNavigate(m.targetId!)}
                      className="mt-1.5 font-mono text-[10px] text-sky-400 hover:underline"
                    >
                      Jump to section →
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Quick Chips */}
            <div className="flex gap-1.5 overflow-x-auto border-t border-white/10 px-3 py-2">
              {QUICK_PROMPTS.map((chip) => (
                <button
                  key={chip}
                  onClick={() => sendPrompt(chip)}
                  className="shrink-0 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[10px] text-slate-300 transition-colors hover:border-emerald-400/50 hover:text-emerald-300"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendPrompt(input);
              }}
              className="flex items-center gap-2 border-t border-white/10 p-3"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about projects or skills..."
                className="flex-1 bg-transparent text-xs text-white placeholder-slate-500 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Send message"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-400 text-slate-950 transition-transform hover:scale-105"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Trigger Pill */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="group inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-[#0b1015]/90 px-4 py-2.5 text-xs font-semibold text-white shadow-[0_12px_36px_rgba(0,0,0,0.5)] backdrop-blur-xl transition-all hover:scale-[1.04] hover:border-emerald-400"
      >
        <Sparkles className="h-4 w-4 text-emerald-400" />
        <span>Ask Akash</span>
      </button>
    </div>
  );
}
