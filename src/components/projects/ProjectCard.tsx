"use client";

import { Play, RotateCcw, Square } from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import { type ActionDispatch, useEffect, useRef, useState } from "react";
import type { Action } from "@/components/experience/experienceReducer";
import { dealCard } from "@/lib/motion";
import { videoSource } from "@/lib/video";
import type { Project } from "@/types/project";
import { PreviewVideo } from "./PreviewVideo";
import { ProjectMeta } from "./ProjectMeta";

interface Props {
  project: Project;
  index: number;
  open: boolean;
  active: boolean;
  dimmed: boolean;
  playing: boolean;
  dispatch: ActionDispatch<[Action]>;
}

const buttons = {
  idle: { icon: Play, label: "Preview" },
  loading: { icon: Square, label: "Stop" },
  playing: { icon: Square, label: "Stop" },
  ended: { icon: RotateCcw, label: "Replay" },
  failed: { icon: RotateCcw, label: "Retry" },
};

export function ProjectCard({ project, index, open, active, dimmed, playing, dispatch }: Props) {
  const { slug: id, title, summary, poster, preview } = project;
  const slot = useRef<HTMLLIElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState<"loading" | "playing" | "ended" | "failed">("loading");
  const view = playing ? status : "idle";
  const { icon: Icon, label } = buttons[view];

  useEffect(() => {
    if (playing || !video.current) return;
    video.current.pause();
    video.current.currentTime = 0;
  }, [playing]);

  const toggle = () => {
    const element = video.current!;
    if (view === "loading" || view === "playing") return dispatch({ type: "dismiss" });
    setStatus("loading");
    // assigned on first play: <source> children stall the page load event in WebKit
    if (!element.getAttribute("src") || element.error) {
      element.src = videoSource(element, preview);
    }
    element.currentTime = 0;
    // play() must run inside the click handler or mobile browsers block it
    element.play().catch((error: DOMException) => {
      if (error.name !== "AbortError") setStatus("failed");
    });
    dispatch({ type: "play", id });
  };

  return (
    <li
      ref={slot}
      className={`relative w-full max-w-sm sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)] ${active ? "z-10" : ""}`}
    >
      <motion.div
        variants={dealCard(index)}
        custom={slot}
        initial="closed"
        animate={open ? "open" : "closed"}
        className="h-full"
      >
        <article
          data-card
          data-active={active}
          // move, not enter: cards sliding under a resting cursor should not take focus
          onPointerMove={(event) => event.pointerType === "mouse" && dispatch({ type: "focus", id })}
          onPointerLeave={(event) => event.pointerType === "mouse" && dispatch({ type: "blur", id })}
          onFocus={() => dispatch({ type: "focus", id })}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) dispatch({ type: "blur", id });
          }}
          onClick={(event) => {
            // the Preview button and the links keep their own behaviour
            if ((event.target as Element).closest("a, button:not([data-expand])")) return;
            const { offsetWidth: width, offsetHeight: height } = event.currentTarget;
            dispatch({ type: "expand", id, width, height });
          }}
          className={`paper flex h-full cursor-pointer flex-col overflow-hidden rounded-xl transition-[scale,filter,box-shadow] duration-300 motion-reduce:transition-none ${
            active
              ? "shadow-2xl shadow-black/70 motion-safe:scale-[1.03] motion-safe:sm:scale-[1.08]"
              : "shadow-lg shadow-black/40"
          } ${dimmed ? "blur-[4px] brightness-75" : ""}`}
        >
          <div className="relative aspect-video bg-ink">
            <Image src={poster} alt="" fill sizes="(min-width: 1024px) 384px, 90vw" className="object-cover" />
            <PreviewVideo
              ref={video}
              label={`${title} preview video`}
              visible={view === "playing" || view === "ended"}
              onPlaying={() => setStatus("playing")}
              onEnded={() => setStatus("ended")}
              onError={() => setStatus("failed")}
            />
            {view === "failed" && (
              <p role="status" className="absolute inset-x-0 bottom-0 bg-black/80 p-2 text-center text-sm text-paper">
                The preview could not be played.
              </p>
            )}
            <button
              type="button"
              onClick={toggle}
              className={`absolute left-1/2 top-3 flex -translate-x-1/2 cursor-pointer items-center gap-2 rounded-full bg-black/75 px-4 py-2 text-sm font-medium text-paper backdrop-blur transition-opacity focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-paper ${
                active ? "opacity-100" : "pointer-events-none opacity-0 pointer-coarse:pointer-events-auto pointer-coarse:opacity-100"
              }`}
            >
              <Icon aria-hidden className="size-3.5 fill-current" />
              {label}
              <span className="sr-only"> {title}</span>
            </button>
          </div>
          <div className="flex flex-1 flex-col gap-3 p-5">
            <h2 className="font-letter text-2xl">
              {/* keyboard route to the details; the click is handled by the card */}
              <button type="button" data-expand aria-haspopup="dialog" className="cursor-pointer text-left">
                {title}
                <span className="sr-only">, show details</span>
              </button>
            </h2>
            <p className="text-sm leading-relaxed opacity-80">{summary}</p>
            <ProjectMeta project={project} />
          </div>
        </article>
      </motion.div>
    </li>
  );
}
