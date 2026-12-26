import { ArrowDown } from "lucide-react";
import { motion } from "motion/react";
import type { Ref } from "react";
import type { about as About } from "@/content/about";

interface Props {
  ref: Ref<HTMLElement>;
  name: string;
  about: typeof About;
  open: boolean;
  onContinue: () => void;
}

const heading = "font-letter text-2xl text-accent sm:text-3xl";

export function AboutPage({ ref, name, about: { sections, skills, experience }, open, onContinue }: Props) {
  return (
    <section
      ref={ref}
      tabIndex={-1}
      inert={!open}
      aria-label={`About ${name}`}
      className="relative z-10 mx-auto flex min-h-dvh w-full max-w-3xl flex-col px-4 py-8 outline-none sm:px-6"
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={open ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
        transition={{ delay: open ? 0.3 : 0, duration: 0.5 }}
        className="paper flex flex-1 flex-col gap-10 rounded-sm px-6 py-10 font-letter shadow-2xl shadow-black/60 sm:px-14 sm:py-14"
      >
        {sections.map((section) => (
          <div key={section.heading} className="flex flex-col gap-3">
            <h2 className={heading}>{section.heading}</h2>
            <p className="text-lg leading-relaxed">{section.body}</p>
          </div>
        ))}

        <div className="flex flex-col gap-4 border-t border-ink/15 pt-8">
          <h2 className={heading}>My skills</h2>
          <ul className="flex flex-wrap gap-2">
            {skills.map((skill, index) => (
              <li key={index} className="rounded-full border border-ink/25 px-3 py-1">
                {skill}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-4 border-t border-ink/15 pt-8">
          <h2 className={heading}>My experience</h2>
          <ul className="flex flex-col gap-5">
            {experience.map(({ role, place, period, summary }, index) => (
              <li key={index}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <h3 className="text-xl">
                    {role}, <span className="italic">{place}</span>
                  </h3>
                  <p className="text-sm uppercase tracking-widest opacity-70">{period}</p>
                </div>
                <p className="leading-relaxed">{summary}</p>
              </li>
            ))}
          </ul>
        </div>

        <button
          type="button"
          onClick={onContinue}
          aria-label="See my projects"
          className="mt-auto cursor-pointer self-center rounded-full border border-ink/30 p-3 text-accent hover:bg-ink/5 focus-visible:outline-2 focus-visible:outline-ink"
        >
          <ArrowDown aria-hidden className="size-6 motion-safe:animate-bounce" />
        </button>
      </motion.div>
    </section>
  );
}
