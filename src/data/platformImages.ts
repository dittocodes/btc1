/**
 * Platform / What We Do section — local assets in public/images/platform/
 * Themes match Footer, Events, and Bengaluru narrative used across the site.
 */
export const PLATFORM_IMAGES = {
  /** Arch strip: Stories / media — community talk */
  mics: {
    src: "/images/platform/founder-fireside.jpg",
    alt: "BTC founder fireside and community storytelling",
  },
  /** Bento + events: Demo Day */
  demoDay: {
    src: "/images/platform/demo-day.jpg",
    alt: "BTC Demo Day audience in Bengaluru",
  },
  /** Arch strip: Hackathon / builders */
  hackathon: {
    src: "/images/platform/hackathon.jpg",
    alt: "Developers at a BTC hackathon workspace",
  },
  /** Tall bento: Mentorship & collaboration */
  team: {
    src: "/images/platform/team-collab.jpg",
    alt: "BTC members collaborating in a Bengaluru workspace",
  },
  /** Arch strip: Bengaluru */
  skyline: {
    src: "/images/platform/bengaluru-skyline.jpg",
    alt: "Bengaluru skyline — home of the tech ecosystem",
  },
  /** Circle tile: AI & deep tech */
  innovation: {
    src: "/images/platform/ai-lab.jpg",
    alt: "AI and deep tech innovation in the BTC network",
  },
} as const;
