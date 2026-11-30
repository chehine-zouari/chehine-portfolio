/*
  story.js — the words of the book. Free to edit at any time (the append-only
  check only protects the lists in roles.js).

  - `chapters`: one entry per year. A year that has roles, events or flagships
    gets a chapter automatically. If a year has no entry here, it still shows,
    just without a title and a short story.
  - `cover`: the sentence under your name on the cover.
  - `tour`: what the avatar says during the 60-second tour.
  - `initiatives`, `endorsements`, `photos`: optional. Items marked
    `placeholder: true` are only shown when the address ends with ?placeholders
    (handy to preview the layout). Remove that flag once the real content is in.
*/

const STORY = {
  cover: "Leading, mentoring and connecting people across IEEE, one chapter at a time.",

  /* Footer line. Fill in text (and optionally by) to show it above the copyright line; leave text empty to hide it. */
  footerQuote: { text: "Alone we go fast, together we go far.", by: "African proverb" },

  chapters: {
    2022: { label: "Prologue", title: "Where it started", lede: "My first steps into the IEEE community: IEEE Day, IEEEXtreme, and the first taste of what volunteering could become." },
    2023: { label: "Chapter 1", title: "First mandates", lede: "My first positions inside the ENIT student branch chapters, and my first time representing the Tunisia Section as an ambassador." },
    2024: { label: "Chapter 2", title: "Leading the chapter", lede: "A year as chair of a joint chapter, with events, competitions and the first big flagship meetings abroad." },
    2025: { label: "Chapter 3", title: "From the chapter to the region", lede: "Congress chair, board secretary and mentor, with more flagship meetings and wider regional work." },
    2026: { label: "Chapter 4", title: "Across Region 8", lede: "Coordinating programs between PES, WIE, DEIS and Young Professionals, and learning to lead at IEEE level." }
  },

  /* Spoken by the avatar during the guided tour (one line per stop). */
  tour: {
    start: "Hi, I'm Chehine's guide. Let me walk you through his IEEE story in about a minute.",
    2022: "It began in 2022, with IEEE Day and IEEEXtreme.",
    2023: "In 2023 came the first mandates in the student branch chapters, and the PES Day ambassador title.",
    2024: "2024: chair of the IAS PES ENIT joint chapter, and the first flagship meetings abroad.",
    2025: "2025: Congress Chair of PES TGM 6.0, and trips to Taipei and Austin.",
    2026: "2026: regional roles across PES, WIE, DEIS and Young Professionals.",
    events: "Here are all the programs and conferences, and in what capacity he took part.",
    recognition: "These are the awards and special recognitions.",
    development: "And the leadership programs behind it all.",
    about: "Here is the person behind the roles.",
    end: "That's the story so far. Ask me anything, or get in touch below."
  },

  /* Spotlights inside a chapter. `year` chooses the chapter.
     Template:  { id: "in-wie-act-5", year: 2026, title: "", role: "", summary: "", results: [""], links: [{ label: "", url: "" }] } */
  initiatives: [
    { id: "in-wie-act-5", year: 2026, title: "WIE ACT 5.0", placeholder: true },
    { id: "in-deis-wie-coffee-talk", year: 2026, title: "IEEE DEIS WIE Coffee Talk", placeholder: true },
    { id: "in-pes-day-tunisia", year: 2024, title: "IEEE PES Day Tunisia", placeholder: true }
  ],

  /* Short quotes from IEEE leaders, only with their permission.
     Template:  { id: "q-1", quote: "", name: "", title: "", year: 2025 } */
  endorsements: [
    { id: "q-placeholder", placeholder: true, quote: "A short quote from an IEEE leader you worked with goes here.", name: "Name", title: "Role, IEEE unit", year: 2025 }
  ],

  /* Photos shown as a strip in a chapter, with a lightbox.
     Template:  { id: "p-1", year: 2024, src: "img/photos/pes-day-2024.jpg", caption: "IEEE PES Day 2024" } */
  photos: [
    { id: "p-ph-1", year: 2025, placeholder: true, caption: "Photo placeholder" },
    { id: "p-ph-2", year: 2025, placeholder: true, caption: "Photo placeholder" },
    { id: "p-ph-3", year: 2025, placeholder: true, caption: "Photo placeholder" }
  ]
};
