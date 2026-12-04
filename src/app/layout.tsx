import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Akash Vishwakarma — AI Engineer & Software Developer",
  description:
    "Portfolio of Akash Vishwakarma (Akashvishwa29): B.Tech CSE student building local-first AI media pipelines, voice-first multilingual assistants, and real-time computer vision studios.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
    >
      <body className="antialiased">{children}</body>
    </html>
  );
}
