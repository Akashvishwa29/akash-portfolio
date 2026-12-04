export interface ProjectData {
  id: string;
  index: string;
  name: string;
  tagline: string;
  description: string;
  features: string[];
  techStack: string[];
  status: string;
  statusTone: "live" | "active" | "beta";
  githubUrl: string;
  liveUrl?: string;
  screenshot: string;
  morphShape: "clipzy" | "kirana" | "tryons" | "blog";
  accentHex: string;
  secondaryHex: string;
  metrics: { label: string; value: string }[];
}

export const PROFILE = {
  name: "Akash Vishwakarma",
  githubHandle: "Akashvishwa29",
  githubUrl: "https://github.com/Akashvishwa29",
  avatarUrl: "/images/akash-avatar.jpg",
  role: "CSE Student · Aspiring AI Engineer & Software Developer",
  headlinePrefix: "Engineering",
  headlineAccent: "Fluid Intelligence",
  headlineSuffix: "for Real-World Systems.",
  bio: "B.Tech Computer Science & Engineering student (2nd Semester) building local-first AI media pipelines, voice-first multilingual retail assistants, and real-time computer vision studios.",
  education: {
    degree: "B.Tech in Computer Science & Engineering (CSE)",
    semester: "2nd Semester",
    institution: "PW Institute of Innovation (PW IOI)",
    verifiedFrom: "GitHub Profile README & open-source-pw-ioi-batch-1",
  },
  skills: {
    "AI & Computer Vision": [
      "Google Gemini Multimodal",
      "MLX Whisper",
      "Faster-Whisper",
      "OpenCV",
      "Pose & Cloth Physics",
    ],
    "Languages & Core": ["Python", "TypeScript", "JavaScript", "C++", "C", "Java"],
    "Frameworks & Web": ["React", "Next.js", "Vite", "FastAPI", "Node.js", "Express", "Tailwind CSS"],
    "Data, Media & Tools": ["SQLite (WAL)", "FFmpeg / VideoToolbox", "yt-dlp", "Google Cloud", "Figma"],
  },
  highlights: [
    {
      title: "Local-First Apple Silicon AI Media Pipeline",
      project: "Clipzy AI",
      detail:
        "Architected an end-to-end 7-phase video clipping and dual-source comparison engine on M2 using MLX Whisper, FFmpeg VideoToolbox, and Pillow RGBA caption rendering.",
    },
    {
      title: "Strictly Read-Only Voice & Bill Intelligence",
      project: "Kirana AI",
      detail:
        "Built a zero-graph, 4-language (EN/HI/MR/GU) shopkeeper assistant with SQLite WAL isolation, Gemini multimodal bill scanning, and WhatsApp/Telegram webhook hardening.",
    },
    {
      title: "Real-Time 30–60 FPS AR Virtual Try-On Studio",
      project: "Tryons (AnyWear Live)",
      detail:
        "Engineered a browser-based 33-keypoint pose tracker with Bézier cloth warping, spring-mass fabric physics, and real-time shader finishes.",
    },
  ],
  notes: {
    hackathonsAndCerts:
      "No public hackathons or formal certifications are listed on github.com/Akashvishwa29 yet — currently focused on shipping production-grade AI and full-stack projects.",
    contactNote:
      "Email and LinkedIn are not publicly listed on github.com/Akashvishwa29. Connect directly via GitHub.",
  },
};

export const PROJECTS: ProjectData[] = [
  {
    id: "clipzy-ai",
    index: "01",
    name: "Clipzy AI",
    tagline: "AI Viral Clipper & Dual-Source Comparison Studio",
    description:
      "A local-first video editor for Apple Silicon. It finds highlights in gameplay recordings, exports vertical shorts with English, Hindi, or Hinglish captions, and synchronizes footage for side-by-side comparisons.",
    features: [
      "Create Clips & Dual-Source Compare (Top/Bottom, Before/After, Side-by-Side, Smart Auto)",
      "MLX Whisper & Faster-Whisper transcription with English, Hindi & Roman Hinglish captions",
      "FFmpeg VideoToolbox hardware-accelerated 1080×1920 / 720×1280 MP4 export + EDL recovery",
      "YouTube Studio drafting, watermark burn-in, Trend Radar & optional Gemini Hybrid AI",
    ],
    techStack: [
      "Python 3.11",
      "FastAPI",
      "FFmpeg",
      "OpenCV",
      "MLX Whisper",
      "Google Gemini",
      "yt-dlp",
      "Vanilla JS",
    ],
    status: "Local app / Web demo",
    statusTone: "live",
    githubUrl: "https://github.com/Akashvishwa29/-CLIPZY",
    liveUrl: "https://clipzy-ai-orcin.vercel.app",
    screenshot: "/screenshots/clipzy-ai.png",
    morphShape: "clipzy",
    accentHex: "#34D399",
    secondaryHex: "#7DD3FC",
    metrics: [
      { label: "Sync Accuracy", value: "0.008s" },
      { label: "Export Target", value: "1080×1920" },
      { label: "Languages", value: "EN · HI · Hinglish" },
    ],
  },
  {
    id: "kirana-ai",
    index: "02",
    name: "Kirana AI",
    tagline: "Voice-First Inventory & Bill Intelligence for Indian Shops",
    description:
      "A voice-first inventory assistant for Indian kirana shops. Shopkeepers can scan supplier bills, look up stock in four languages, and ask questions about their shop data through a read-only SQLite connection.",
    features: [
      "Scan Stock Bill: Camera/upload printed & handwritten Hindi/English supplier bill extraction",
      "Strictly Read-Only Ask Your AI: Voice & text Q&A over isolated SQLite with SQL-mutation refusal",
      "4-Language UI & SpeechSynthesis: English, हिन्दी (hi), मराठी (mr), and ગુજરાતી (gu)",
      "Dual Isolated SQLite DBs (Demo 1,080 records + Live) & HMAC-verified Webhook integration",
    ],
    techStack: [
      "TypeScript",
      "React 18",
      "Vite",
      "Tailwind CSS",
      "Express",
      "better-sqlite3",
      "Gemini Multimodal",
      "i18next",
    ],
    status: "Local app",
    statusTone: "active",
    githubUrl: "https://github.com/Akashvishwa29/kirana-ai",
    screenshot: "/screenshots/kirana-ai.png",
    morphShape: "kirana",
    accentHex: "#7DD3FC",
    secondaryHex: "#34D399",
    metrics: [
      { label: "Test Suite", value: "32/32 Passing" },
      { label: "Locales", value: "4 Languages" },
      { label: "Architecture", value: "Read-Only SQLite" },
    ],
  },
  {
    id: "tryons",
    index: "03",
    name: "Tryons",
    tagline: "AnyWear Live — Real-Time AI Virtual Try-On Studio",
    description:
      "A browser-based virtual fitting studio that tracks body landmarks, warps a garment mesh in real time, and lets users compare the fit against their webcam feed.",
    features: [
      "33-Keypoint Body & Pose Tracking with anti-jitter smoothing at 30–60 FPS (~35ms latency)",
      "Bézier Cloth Warping Engine & spring-mass fabric physics with walking sway and drape sliders",
      "30+ Digital Wardrobe presets, client-side chroma background removal & custom fabric shaders",
      "HD WebM/MP4 Video Recorder, Snapshot Collage cards & E-Commerce Chrome Extension simulator",
    ],
    techStack: [
      "React 18",
      "TypeScript",
      "Vite",
      "Tailwind CSS",
      "HTML5 Canvas",
      "MediaRecorder API",
      "Lucide Icons",
    ],
    status: "Browser prototype",
    statusTone: "beta",
    githubUrl: "https://github.com/Akashvishwa29/Tryons",
    screenshot: "/screenshots/tryons.png",
    morphShape: "tryons",
    accentHex: "#34D399",
    secondaryHex: "#E2E8F0",
    metrics: [
      { label: "Frame Rate", value: "30–60 FPS" },
      { label: "Pose Keypoints", value: "33 Landmarks" },
      { label: "Target Latency", value: "~35ms" },
    ],
  },
  {
    id: "blogging-platform",
    index: "04",
    name: "Blogging Platform",
    tagline: "Web development",
    description: "A small browser project centered on a writing form with fields for a title and post body.",
    features: [],
    techStack: ["HTML", "CSS"],
    status: "Source available",
    statusTone: "active",
    githubUrl: "https://github.com/Akashvishwa29/Blogging-Platform",
    screenshot: "/screenshots/blogging-platform.webp",
    morphShape: "blog",
    accentHex: "#F4B8AD",
    secondaryHex: "#BBC5FB",
    metrics: [],
  },
];
