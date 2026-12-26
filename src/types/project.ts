export interface Project {
  slug: string;
  title: string;
  summary: string;
  tags: string[];
  poster: string;
  preview: { webm?: string; mp4: string };
  liveUrl?: string;
  repoUrl?: string;
}
