import type { Variants } from "motion/react";
import type { RefObject } from "react";

const ease = [0.45, 0, 0.2, 1] as const;
const flap = 0.5;
const flapOverlap = 0.3;
const dealDelay = 0.2;
const dealStagger = 0.07;

const fold = (angle: number, depth: number, openDelay: number, closeDelay: number): Variants => ({
  closed: { rotateX: angle, z: depth, transition: { duration: flap, ease, delay: closeDelay } },
  open: { rotateX: 0, z: 0, transition: { duration: flap, ease, delay: openDelay } },
});

export const topFlap = fold(-180, 2, 0, flapOverlap);
export const bottomFlap = fold(180, 1, flapOverlap, 0);

export const flapShade: Variants = {
  closed: { opacity: 0.45, transition: { duration: flap, ease } },
  open: { opacity: 0, transition: { duration: flap, ease, delay: flapOverlap } },
};

export const letterRecede: Variants = {
  closed: { opacity: 1, transition: { duration: 0.35, ease } },
  open: { opacity: 0, transition: { duration: 0.45, ease, delay: dealDelay } },
};

export const dealCard = (index: number): Variants => ({
  closed: { opacity: 0, scale: 0.7, x: 0, y: 0, transition: { duration: 0.2 } },
  open: (slot: RefObject<HTMLElement | null>) => {
    const { left, top, width, height } = slot.current!.getBoundingClientRect();
    return {
      opacity: [0, 1],
      scale: [0.7, 1],
      x: [window.innerWidth / 2 - (left + width / 2), 0],
      y: [window.innerHeight / 2 - (top + height / 2), 0],
      transition: { duration: 0.45, ease, delay: dealDelay + index * dealStagger },
    };
  },
});
