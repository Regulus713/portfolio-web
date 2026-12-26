// read at build time from .env.local (or the host's settings), so they stay out of the repository
const { CONTACT_PHONE: phone, CONTACT_EMAIL: email } = process.env;

export const profile = {
  name: "Raid Boudra",
  title: "AI Full-Stack Developer\u00a0/ Agentic AI Developer",
  intro: "I build software that reads, listens and reasons. Here is some of my recent work.",
  description: "Portfolio of Your Name, AI developer: selected projects with video previews.",
  links: [
    // +1: North American number
    ...(phone ? [{ label: phone, href: `tel:+1${phone.replace(/\D/g, "")}` }] : []),
    ...(email ? [{ label: email, href: `mailto:${email}` }] : []),
    { label: "GitHub", href: "https://github.com/" },
    { label: "LinkedIn", href: "https://www.linkedin.com/" },
  ],
};

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
