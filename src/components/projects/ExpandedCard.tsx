"use client";

import { X } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { videoSource } from "@/lib/video";
import type { Project } from "@/types/project";
import { ProjectMeta } from "./ProjectMeta";

interface Props {
  project: Project;
  /** size of the card in the grid */
  width: number;
  height: number;
  onClose: () => void;
}

const growth = 2.5;

export function ExpandedCard({ project, width, height, onClose }: Props) {
  const { title, summary, poster, preview } = project;
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);

  // close() before the node is removed, so the browser hands focus back to the card
  useLayoutEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  useEffect(() => {
    video.current!.src = videoSource(video.current!, preview);
  }, [preview]);

  return (
    <dialog
      ref={dialog}
      aria-label={`${title} project details`}
      // Escape is handled with the page's other dismissals
      onCancel={(event) => event.preventDefault()}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-black/70 backdrop-blur-sm"
    >
      <div className="flex h-full p-4 phone:p-0" onClick={(event) => event.target === event.currentTarget && onClose()}>
        <motion.article
          initial={{ opacity: 0, scale: 1 / growth }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          style={{ width: width * growth, height: height * growth }}
          className="paper relative m-auto flex max-h-full max-w-full flex-col overflow-hidden rounded-2xl shadow-2xl phone:h-full! phone:w-full! phone:rounded-none"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute right-4 top-4 z-10 cursor-pointer rounded-full bg-black/75 p-2.5 text-paper hover:bg-black focus-visible:outline-2 focus-visible:outline-paper"
          >
            <X aria-hidden className="size-5" />
          </button>
          <section aria-label="Video" className="flex h-[66%] shrink-0 flex-col">
            <div className="relative min-h-0 flex-1 bg-black">
              <video
                ref={video}
                controls
                playsInline
                preload="metadata"
                poster={poster}
                aria-label={`${title} project video`}
                onError={() => setFailed(true)}
                className="absolute inset-0 h-full w-full object-contain"
              />
              {failed && (
                <p role="status" className="absolute inset-x-0 top-0 bg-black/80 p-2 text-center text-sm text-paper">
                  The video could not be played.
                </p>
              )}
            </div>
          </section>
          <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto border-t border-ink/15 p-4 sm:gap-4 sm:p-6">
            <h2 className="font-letter text-3xl sm:text-4xl">{title}</h2>
            {/* grows to push the tags and links to the bottom of the card */}
            <p className="grow leading-relaxed sm:text-lg">{summary}</p>
            <ProjectMeta project={project} />
          </div>
        </motion.article>
      </div>
    </dialog>
  );
}
