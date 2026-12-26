import { CodeXml, ExternalLink } from "lucide-react";
import type { Project } from "@/types/project";

export function ProjectMeta({ project: { title, tags, liveUrl, repoUrl } }: { project: Project }) {
  const links = [
    { href: liveUrl, text: "Live", Icon: ExternalLink },
    { href: repoUrl, text: "Code", Icon: CodeXml },
  ];

  return (
    <>
      <ul className="flex flex-wrap gap-2">
        {tags.map((tag) => (
          <li key={tag} className="rounded-full border border-ink/25 px-2.5 py-0.5 text-xs">
            {tag}
          </li>
        ))}
      </ul>
      <div className="mt-auto flex gap-4 pt-1 text-sm font-medium text-accent">
        {links.map(
          ({ href, text, Icon }) =>
            href && (
              <a key={text} href={href} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 hover:underline">
                <Icon aria-hidden className="size-4" />
                {text}
                <span className="sr-only"> {title}</span>
              </a>
            ),
        )}
      </div>
    </>
  );
}
