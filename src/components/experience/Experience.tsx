"use client";

import { Volume2, VolumeX } from "lucide-react";
import { MotionConfig } from "motion/react";
import { useEffect, useReducer, useRef, useState } from "react";
import { AboutPage } from "@/components/about/AboutPage";
import { Letter } from "@/components/letter/Letter";
import { ExpandedCard } from "@/components/projects/ExpandedCard";
import { ProjectDeck } from "@/components/projects/ProjectDeck";
import { Backdrop } from "@/components/scene/Backdrop";
import type { about as About } from "@/content/about";
import type { profile as Profile } from "@/content/profile";
import type { stack as Stack } from "@/content/stack";
import { useDismiss } from "@/hooks/useDismiss";
import type { Project } from "@/types/project";
import { activeId, initialState, reducer } from "./experienceReducer";

const shortcut = "#work";

interface Props {
  profile: typeof Profile;
  about: typeof About;
  stack: typeof Stack;
  projects: Project[];
}

export function Experience({ profile, about, stack, projects }: Props) {
  const { name, title, intro, links } = profile;
  const [state, dispatch] = useReducer(reducer, initialState);
  const [sound, setSound] = useState(false);
  const [folds, setFolds] = useState(0);
  const aboutPage = useRef<HTMLElement>(null);
  const deck = useRef<HTMLElement>(null);
  const letterButton = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);
  const open = state.letter === "open";
  const active = activeId(state);
  const { expanded } = state;

  useEffect(() => {
    if (window.location.hash === shortcut) dispatch({ type: "skip" });
  }, []);

  useEffect(() => {
    if (state.letter === "open") {
      wasOpen.current = true;
      // shared /#work links skip past the about page
      const skipped = window.location.hash === shortcut;
      if (skipped) deck.current?.scrollIntoView();
      (skipped ? deck : aboutPage).current?.focus({ preventScroll: true });
    } else if (state.letter === "closed" && wasOpen.current) {
      wasOpen.current = false;
      letterButton.current?.focus();
    }
  }, [state.letter]);

  const rustle = () => {
    if (sound) new Audio("/sounds/paper.mp3").play().catch(() => {});
  };

  const openLetter = () => {
    rustle();
    dispatch({ type: "open" });
  };

  const foldLetter = () => {
    rustle();
    dispatch({ type: "close" });
    if (window.location.hash === shortcut) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    window.scrollTo(0, 0);
    // a fresh deck, so the cards deal out again next time
    setFolds((count) => count + 1);
  };

  const showProjects = () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    deck.current?.focus({ preventScroll: true });
    deck.current?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  };

  const dismiss = () => dispatch({ type: "dismiss" });
  const collapse = () => dispatch({ type: "collapse" });
  const onClickAway = useDismiss(() => {
    if (expanded) collapse();
    else if (active) dismiss();
    else if (state.letter !== "closed") foldLetter();
  }, dismiss);

  const reveal = `transition-opacity duration-500 ${open ? "opacity-100" : "opacity-0"}`;

  return (
    <MotionConfig reducedMotion="user">
      <main
        onClick={onClickAway}
        className={`relative isolate flex flex-col ${open ? "min-h-dvh" : "h-dvh overflow-hidden"}`}
      >
        <Backdrop focused={active !== null} />

        <header
          className={`relative z-20 flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4 transition-colors duration-500 sm:px-8 ${
            open ? "border-paper/15 bg-paper/10 backdrop-blur-md motion-safe:animate-header-wake" : "border-transparent"
          }`}
        >
          <h1 className={reveal}>
            <span className="font-letter text-2xl">{name}</span>
            <span className="block text-xs uppercase tracking-[0.25em] opacity-80 sm:ml-3 sm:inline">{title}</span>
          </h1>
          <div className="ml-auto flex items-center gap-5 text-sm">
            <nav inert={!open} className={`flex flex-wrap items-center justify-end gap-x-5 gap-y-2 ${reveal}`}>
              {links.map(({ label, href }) => (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel="noreferrer"
                  className="hover:underline"
                >
                  {label}
                </a>
              ))}
              <button
                type="button"
                onClick={foldLetter}
                className="cursor-pointer rounded-full border border-paper/40 px-3 py-1.5 hover:bg-paper/10"
              >
                Fold letter
              </button>
            </nav>
            <button
              type="button"
              aria-pressed={sound}
              aria-label="Paper sounds"
              onClick={() => setSound(!sound)}
              className="cursor-pointer rounded-full p-2 hover:bg-paper/10"
            >
              {sound ? <Volume2 aria-hidden className="size-4" /> : <VolumeX aria-hidden className="size-4" />}
            </button>
          </div>
        </header>

        <Letter
          letter={state.letter}
          name={name}
          title={title}
          intro={intro}
          buttonRef={letterButton}
          onOpen={openLetter}
          onUnfolded={() => dispatch({ type: "opened" })}
        />

        <AboutPage ref={aboutPage} name={name} about={about} open={open} onContinue={showProjects} />

        <ProjectDeck key={folds} ref={deck} intro={intro} stack={stack} projects={projects} state={state} dispatch={dispatch} />
      </main>
      {expanded && (
        <ExpandedCard
          project={projects.find((project) => project.slug === expanded.id)!}
          width={expanded.width}
          height={expanded.height}
          onClose={collapse}
        />
      )}
    </MotionConfig>
  );
}
