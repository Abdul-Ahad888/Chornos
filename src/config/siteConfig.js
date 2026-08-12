// ============================================================
// SITE CONFIGURATION
// Edit this file to customize the template.
// You do NOT need to edit the animation components.
// ============================================================

export const siteConfig = {
  brand: {
    name: "CHRONOS",
    tagline: "A JOURNEY THROUGH TIME",
  },

  seo: {
    title: "Cinematic Timeline Scrolling Experience",
    description: "A cinematic interactive timeline experience.",
  },

  loader: {
    enabled: true,
    messages: [
      "Calibrating Timeline...",
      "Initializing Temporal Matrix...",
      "Synchronizing Era Frequencies...",
      "Opening Temporal Gateway...",
    ],
  },

  navigation: {
    enabled: true,
  },

  effects: {
    particles: true,
    mouseTrail: true,
    transitionEffects: true,
    reducedMotionSupport: true,
  },

  // Demo timeline content.
  // Change these values to turn this template into your own project.
  eras: [
    {
      id: "ancient",
      label: "3000 BC",
      eyebrow: "3000 BC",
      title: "THE DAWN OF",
      titleAccent: "CIVILIZATION",
      description: "The beginning of human civilization.",
    },
    {
      id: "medieval",
      label: "1200 AD",
      eyebrow: "1200 AD",
      title: "THE AGE OF",
      titleAccent: "IRON & STONE",
      description: "An era shaped by stone, steel and kingdoms.",
    },
    {
      id: "industrial",
      label: "1850",
      eyebrow: "1850",
      title: "THE INDUSTRIAL",
      titleAccent: "REVOLUTION",
      description: "Machines transformed the world.",
    },
    {
      id: "modern",
      label: "2026",
      eyebrow: "2026",
      title: "THE DIGITAL",
      titleAccent: "AGE",
      description: "Technology connects a world without borders.",
    },
    {
      id: "future",
      label: "2150",
      eyebrow: "2150",
      title: "THE NEXT",
      titleAccent: "HORIZON",
      description: "A vision of what humanity may become.",
    },
    {
      id: "space",
      label: "3000",
      eyebrow: "3000",
      title: "BEYOND THE",
      titleAccent: "STARS",
      description: "Humanity reaches beyond its home world.",
    },
  ],

  finalSection: {
    enabled: true,
    words: ["PAST", "PRESENT", "FUTURE", "ARE ONE"],
  },

  credits: {
    enabled: true,
    heading: "THE END IS THE BEGINNING",
    createdBy: "YOUR NAME",
    tagline: "A JOURNEY THROUGH TIME",
  },

  theme: {
    primary: "#c8a97a",
    background: "#000000",
    text: "#ffffff",
    accent: "#00fff0",
  },

  social: {
    instagram: "",
    behance: "",
    dribbble: "",
    github: "",
  },
};
