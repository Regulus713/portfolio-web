import { Experience } from "@/components/experience/Experience";
import { about } from "@/content/about";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { stack } from "@/content/stack";

export default function Home() {
  return <Experience profile={profile} about={about} stack={stack} projects={projects} />;
}
