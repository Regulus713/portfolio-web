"use client";

import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { type Ref, useEffect } from "react";
import type { State } from "@/components/experience/experienceReducer";
import { bottomFlap, letterRecede, topFlap } from "@/lib/motion";
import { LetterPanel } from "./LetterPanel";

interface Props {
  letter: State["letter"];
  name: string;
  title: string;
  intro: string;
  buttonRef: Ref<HTMLButtonElement>;
  onOpen: () => void;
  onUnfolded: () => void;
}

export function Letter({ letter, name, title, intro, buttonRef, onOpen, onUnfolded }: Props) {
  const closed = letter === "closed";
  const reducedMotion = useReducedMotion();
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const rotateX = useSpring(tiltX, { stiffness: 120, damping: 18 });
  const rotateY = useSpring(tiltY, { stiffness: 120, damping: 18 });

  useEffect(() => {
    if (!closed || reducedMotion) return;
    const tilt = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      tiltX.set((0.5 - event.clientY / window.innerHeight) * 10);
      tiltY.set((event.clientX / window.innerWidth - 0.5) * 10);
    };
    window.addEventListener("pointermove", tilt);
    return () => {
      window.removeEventListener("pointermove", tilt);
      tiltX.set(0);
      tiltY.set(0);
    };
  }, [closed, reducedMotion, tiltX, tiltY]);

  return (
    <div className={`pointer-events-none fixed inset-0 grid place-items-center ${closed ? "z-[15]" : "z-0"}`}>
      <motion.div
        data-testid="letter"
        variants={letterRecede}
        initial="closed"
        animate={letter === "open" ? "open" : "closed"}
        className="perspective-[1400px]"
      >
        <motion.div
          style={{ rotateX, rotateY }}
          initial="closed"
          animate={closed ? "closed" : "open"}
          className="relative h-[var(--panel-h)] w-[var(--letter-w)] font-letter transform-3d"
        >
          <div aria-hidden className="absolute inset-0 transform-3d">
            <LetterPanel className="top-0 shadow-2xl">
              <p className="text-[length:calc(var(--type-w)*0.048)] leading-snug">{intro}</p>
            </LetterPanel>
            <LetterPanel
              className="top-full origin-top border-t border-ink/15"
              variants={bottomFlap}
              onAnimationComplete={(variant) => variant === "open" && onUnfolded()}
            >
              <p className="self-end text-[length:calc(var(--type-w)*0.07)] italic">{name}</p>
              <p className="self-end text-balance text-right text-[length:calc(var(--type-w)*0.035)] uppercase tracking-[0.25em]">
                {title}
              </p>
            </LetterPanel>
            <LetterPanel
              className="bottom-full origin-bottom border-b border-ink/15"
              variants={topFlap}
              outside={
                <>
                  <p className="text-[length:calc(var(--type-w)*0.11)] leading-tight">{name}</p>
                  <p className="text-balance text-[length:calc(var(--type-w)*0.042)] uppercase tracking-[0.35em] text-accent">
                    {title}
                  </p>
                  <p className="mt-[5%] text-[length:calc(var(--type-w)*0.038)] italic opacity-70">
                    Click to unfold
                  </p>
                </>
              }
            >
              <p className="text-[length:calc(var(--type-w)*0.1)] italic">Hello,</p>
            </LetterPanel>
          </div>
          <button
            ref={buttonRef}
            type="button"
            inert={!closed}
            aria-expanded={!closed}
            aria-label={`Open the letter from ${name}, ${title}`}
            onClick={onOpen}
            className="pointer-events-auto absolute inset-0 translate-z-[3px] cursor-pointer outline-offset-8 focus-visible:outline-2 focus-visible:outline-paper"
          />
        </motion.div>
      </motion.div>
    </div>
  );
}
