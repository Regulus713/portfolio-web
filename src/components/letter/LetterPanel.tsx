import { motion, type Variants } from "motion/react";
import type { ReactNode } from "react";
import { flapShade } from "@/lib/motion";

interface Props {
  children: ReactNode;
  outside?: ReactNode;
  className: string;
  variants?: Variants;
  onAnimationComplete?: (variant: unknown) => void;
}

const face =
  "paper absolute inset-0 flex flex-col items-center justify-center overflow-hidden px-[8%] text-center backface-hidden";

export function LetterPanel({ children, outside, className, variants, onAnimationComplete }: Props) {
  return (
    <motion.div
      className={`absolute left-0 h-full w-full transform-3d ${className}`}
      variants={variants}
      onAnimationComplete={onAnimationComplete}
    >
      <div className={face}>
        {children}
        {variants && <motion.div variants={flapShade} className="pointer-events-none absolute inset-0 bg-black" />}
      </div>
      {variants && (
        <div className={`${face} rotate-x-180 shadow-2xl`}>{outside}</div>
      )}
    </motion.div>
  );
}
