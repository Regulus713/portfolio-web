import type { Project } from "@/types/project";

const media = (slug: string) => ({
  slug,
  poster: `/projects/${slug}/poster.jpg`,
  preview: { webm: `/projects/${slug}/preview.webm`, mp4: `/projects/${slug}/preview.mp4` },
});

export const projects: Project[] = [
  {
    ...media("atlas"),
    title: "Phantom",
    summary: "a real-time collaborative system design workspace. Users describe a system in plain English, an AI agent maps that system onto a shared canvas, collaborators refine the architecture, and the app generates a technical specification from the resulting graph.",
    tags: ["Next.js", "TypeScript", "React", "Tailwind CSS / Shadcn UI", "Clerk Auth", "Trigger.dev", "Liveblocks", "Vercel"],
    liveUrl: "https://phantom.raidboudra.com",
    repoUrl: "https://example.com",
  },
  {
    ...media("lens"),
    title: "Lens",
    summary: "Visual inspection that flags product defects from a camera feed.",
    tags: ["Computer vision", "Python", "ONNX"],
    liveUrl: "https://example.com",
    repoUrl: "https://example.com",
  },
  {
    ...media("relay"),
    title: "Relay",
    summary: "An agent workflow builder with human approval steps and full run traces.",
    tags: ["Agents", "Next.js", "Queues"],
    liveUrl: "https://example.com",
    repoUrl: "https://example.com",
  },
];
