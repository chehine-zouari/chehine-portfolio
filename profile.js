/*
  profile.js — who you are. Free to edit at any time (the append-only check
  only protects the lists in roles.js).
*/

/* Files such as img/chehine.jpg are resolved from this script, so they also load on chapter pages like /2025/. */
const SITE_BASE = (document.currentScript && document.currentScript.src) || location.href;
const asset = (p) => (!p || /^(https?:|data:|\/)/.test(p) ? p : new URL(p, SITE_BASE).href);

const PROFILE = {
  name: "Mohamed Iyadh Chehine Zouari",
  firstLine: "Mohamed Iyadh",
  lastLine: "Chehine Zouari",
  tagline: "IEEE Tunisia Section Volunteer",
  volunteeringSince: 2022,
  siteUrl: "https://chehine-portfolio.vercel.app",

  summary: [
    "Globally active IEEE volunteer since 2022, leading large-scale programs, coordinating regional and international initiatives, and mentoring executive teams across IEEE PES, IAS, DEIS, WIE, YP, and DataPort communities.",
    "Recognized for delivering high-impact events and for representing IEEE at flagship conferences, with sustained contributions to regional development, global outreach, and community empowerment."
  ],

  /* About section: photo and short bio (only facts already in the CV). */
  photo: { src: "img/chehine.jpg", alt: "Portrait of Mohamed Iyadh Chehine Zouari in a grey suit" },
  bio: "Industrial engineer trained at ENIT in Tunis, with a minor in Data Science for Smart Industry and a 2026 visiting research placement at McMaster University through Mitacs. Alongside my studies I have volunteered with IEEE since 2022, from organising student branch events to chairing a joint chapter and helping lead regional programs.",
  /* Avatar of the site assistant. */
  avatar: "img/avatar.jpg",

  /* Where the globe's arcs start. */
  home: { city: "Tunis", lat: 36.8065, lng: 10.1815 },

  /* Full names shown on the hero constellation and used by the assistant. */
  unitNames: {
    PES: "Power & Energy Society",
    IAS: "Industry Applications Society",
    IES: "Industrial Electronics Society",
    WIE: "Women in Engineering",
    DEIS: "Dielectrics and Electrical Insulation Society",
    YP: "Young Professionals",
    R8: "Region 8 (Europe, Middle East and Africa)",
    DataPort: "IEEE DataPort",
    Other: "Other IEEE events"
  },

  /* Society logos shown on role cards. Leave empty to use simple monogram badges.
     To use an official logo, save it in img/logos/ and add a line, e.g.  PES: "img/logos/pes.svg"
     (get logos from each society's brand resources and follow IEEE's logo-use rules). */
  unitLogos: {
    /* PES: "img/logos/pes.svg", IAS: "img/logos/ias.svg", WIE: "img/logos/wie.svg", */
  },

  /* The site assistant. `shortName` is how it refers to you in answers. */
  assistant: { name: "Site assistant", shortName: "Chehine" },

  /* Email is assembled in the browser so it is not sitting in the page as plain text. */
  email: { user: "chehinezouari.21", domain: "ieee.org" },
  linkedin: "https://www.linkedin.com/in/mohamed-iyadh-chehine-zouari",
  location: "Tunis, Tunisia",

  education: [
    {
      school: "National Engineering School of Tunis (ENIT), University of Tunis El Manar",
      degree: "Master's Degree in Industrial Engineering, Next Production Revolution (NEPREV), M2",
      when: "Sep 2025 – Present"
    },
    {
      school: "National Engineering School of Tunis (ENIT), University of Tunis El Manar",
      degree: "Engineering Degree in Industrial Engineering, minor: Data Science for Smart Industry",
      when: "Sep 2022 – Oct 2026"
    },
    {
      school: "Preparatory Institute for Engineering Studies of Nabeul (IPEIN), University of Carthage",
      degree: "Pre-engineering: Physics and Chemistry preparatory cycle",
      when: "Sep 2020 – Jun 2022"
    }
  ],

  /* Shown under Education in the About section. Add new placements at the top. */
  researchTitle: "Research experience",
  research: [
    {
      school: "Faculty of Engineering, McMaster University (Canada)",
      degree: "Undergraduate Visiting Researcher Student, MITACS GRI 2026",
      when: "May – Jul 2026"
    }
  ],

  languages: [
    { name: "Arabic", level: "Native" },
    { name: "English", level: "C1" },
    { name: "French", level: "B2" },
    { name: "Spanish", level: "B1" },
    { name: "German", level: "A1" },
    { name: "Japanese", level: "N5" }
  ]
};
