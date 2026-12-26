import { motion } from "motion/react";
import type { stack as Stack } from "@/content/stack";

export function TechStack({ stack, open }: { stack: typeof Stack; open: boolean }) {
  return (
    <motion.ul
      aria-label="Tech stack"
      initial={{ opacity: 0 }}
      animate={{ opacity: open ? 1 : 0 }}
      transition={{ delay: open ? 0.4 : 0 }}
      className="mx-auto flex max-w-64 flex-wrap justify-center gap-5 sm:max-w-none"
    >
      {stack.map(({ name, path, color }) => (
        <li key={name} className="flex w-[70px] flex-col items-center gap-2 text-xs">
          <span className="paper grid size-[70px] place-items-center rounded-full shadow-lg shadow-black/40">
            <svg aria-hidden viewBox="0 0 24 24" fill={color} className="size-8">
              <path d={path} />
            </svg>
          </span>
          {name}
        </li>
      ))}
    </motion.ul>
  );
}
