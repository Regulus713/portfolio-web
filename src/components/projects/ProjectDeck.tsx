"use client";

import { motion, useInView } from "motion/react";
import { type ActionDispatch, type Ref, useRef } from "react";
import { activeId, type Action, type State } from "@/components/experience/experienceReducer";
import type { stack as Stack } from "@/content/stack";
import type { Project } from "@/types/project";
import { ProjectCard } from "./ProjectCard";
import { TechStack } from "./TechStack";

interface Props {
  ref: Ref<HTMLElement>;
  intro: string;
  stack: typeof Stack;
  projects: Project[];
  state: State;
  dispatch: ActionDispatch<[Action]>;
}

export function ProjectDeck({ ref, intro, stack, projects, state, dispatch }: Props) {
  const open = state.letter === "open";
  const active = activeId(state);
  const list = useRef<HTMLUListElement>(null);
  // deal once the cards are scrolled into view, not while the about page is showing
  const seen = useInView(list, { once: true, margin: "0px 0px -20% 0px" });

  return (
    <section
      ref={ref}
      tabIndex={-1}
      inert={!open}
      aria-label="Selected work"
      className="relative z-10 mx-auto flex min-h-dvh w-full max-w-6xl flex-col justify-center gap-10 px-6 py-8 outline-none"
    >
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: open ? 1 : 0 }}
        transition={{ delay: open ? 0.3 : 0 }}
        className="mx-auto max-w-xl text-balance text-center font-letter text-2xl"
      >
        {intro}
      </motion.p>
      <TechStack stack={stack} open={open} />
      <ul ref={list} className="flex flex-wrap justify-center gap-6">
        {projects.map((project, index) => (
          <ProjectCard
            key={project.slug}
            project={project}
            index={index}
            open={open && seen}
            active={active === project.slug}
            dimmed={active !== null && active !== project.slug}
            playing={state.playingId === project.slug}
            dispatch={dispatch}
          />
        ))}
      </ul>
    </section>
  );
}
