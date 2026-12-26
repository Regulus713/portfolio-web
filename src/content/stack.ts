import { siNextdotjs, siPostgresql, siPrisma, siReact, siTypescript } from "simple-icons";

const tech = (name: string, icon: { path: string; hex: string }, color = `#${icon.hex}`) => ({
  name,
  path: icon.path,
  color,
});

export const stack = [
  tech("Next.js", siNextdotjs),
  tech("TypeScript", siTypescript),
  // the official cyan is too faint on paper, so use react.dev's darker blue
  tech("React", siReact, "#087ea4"),
  tech("PostgreSQL", siPostgresql),
  tech("Prisma", siPrisma),
];
