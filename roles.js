/*
  roles.js — all the content that grows over time.

  HOW TO UPDATE
  - Add new entries at the END of the right list (roles, events, flagships, awards, development).
  - Every entry needs a unique, permanent `id`. Never reuse or rename an id.
  - Never edit or delete an existing entry. The GitHub check on pull requests blocks it.
    (For a deliberate typo fix, add the label `correction` to the pull request.)
  - `start` / `end` use "YYYY-MM" (or just "YYYY" when the month is unknown).
    A role with no `end` is shown as current.
  - `units` drives the filter chips: PES, IAS, IES, WIE, DEIS, YP, R8, DataPort, Other.
  - A new flagship needs `lat` and `lng` (decimal degrees) to appear on the globe.
  - Events: optional `year` places an event in that year's chapter of the story view.
  - Awards: `tone` is "gold" or "blue"; `roleId` (optional) links the medal to a role's id;
    `category` is "individual" (personal award), "chapter" (awarded to a chapter or unit you led)
    or "competitive" (contest result or competitive selection).
*/

const PORTFOLIO = {

  roles: [

    /* ---------- 2023 ---------- */
    {
      id: "2023-pes-sbc-vice-chair",
      kind: "leadership",
      title: "Vice Chair",
      org: "IEEE PES ENIT Student Branch Chapter",
      units: ["PES"],
      start: "2023", end: "2023", period: "Mandate 2023",
      highlights: [
        { label: "Project oversight", text: "Supervised ongoing chapter projects, ensuring progress, coordination, and timely execution." },
        { label: "Event coordination", text: "Coordinated major activities, including IEEE PES GREECON 2.0, managing logistics and team alignment." }
      ],
      links: []
    },
    {
      id: "2023-ias-sbc-secretary",
      kind: "leadership",
      title: "Secretary",
      org: "IEEE IAS ENIT Student Branch Chapter",
      units: ["IAS"],
      start: "2023", end: "2023", period: "Mandate 2023",
      highlights: [
        { label: "Documentation management", text: "Organized and maintained chapter documents, ensuring structured record-keeping and accessibility." },
        { label: "Meeting & event reporting", text: "Documented meeting minutes, workshops, and events with accuracy and consistency." }
      ],
      links: []
    },
    {
      id: "2023-tuned-6-ambassador-coordinator",
      kind: "leadership",
      title: "Ambassador Coordinator",
      org: "IEEE TunED (Tunisian Engineering Day) 6.0",
      units: ["Other"],
      start: "2023-09", end: "2023-10", period: "Sep – Oct 2023",
      highlights: [
        { label: "Ambassador recruitment & supervision", text: "Recruited and supervised a team of 20+ ambassadors, ensuring readiness, alignment, and consistent engagement throughout the event cycle." },
        { label: "Guidance & task coordination", text: "Provided continuous support through task delegation, performance assessment, and motivation to ensure effective event promotion." }
      ],
      links: []
    },

    /* ---------- 2024 ---------- */
    {
      id: "2024-ias-pes-jc-chair",
      kind: "leadership",
      title: "Chair",
      org: "IEEE IAS PES ENIT Student Branch Joint Chapter",
      units: ["IAS", "PES"],
      start: "2024", end: "2024", period: "Mandate 2024",
      highlights: [
        { label: "Membership & activity growth", text: "Achieved 55% membership growth (highest in 3 years) and 75% activity increase (highest in 5 years), while leading the team to 1st place in both technical and non-technical challenges at PES TGM." },
        { label: "Global recognition & international collaboration", text: "Earned the IEEE High Performing Student Branch Chapter Award and expanded international partnerships with IEEE Student Branches in Turkey, Egypt, Zimbabwe, Mauritius, and others." }
      ],
      links: [
        { label: "Report", url: "https://drive.google.com/file/d/1O7jTw4V4Cb_QW9evfsSTFfEvH8fl73Iw/view?usp=sharing" }
      ]
    },
    {
      id: "2024-copx-1-program-manager",
      kind: "leadership",
      title: "Program Manager & Ambassador Coordinator",
      org: "IEEE COPx (Conference Of Parties) 1.0",
      units: ["Other"],
      start: "2024-02", end: "2024-04", period: "Feb – Apr 2024",
      highlights: [
        { label: "Event planning & stakeholder coordination", text: "Oversaw the full event planning process, coordinating with workshop trainers, hackathon juries, panelists, roundtable juries, and special guests to ensure smooth program execution." },
        { label: "Ambassador recruitment & leadership", text: "Managed a team of 20+ ambassadors through diligent recruitment, task delegation, performance evaluation, and continuous guidance to support event promotion." }
      ],
      links: []
    },
    {
      id: "2024-pes-zero-hunger-day-3-event-manager",
      kind: "leadership",
      title: "Event Manager",
      org: "IEEE PES Zero Hunger Day 3.0",
      units: ["PES"],
      start: "2024-03", end: "2024-05", period: "Mar – May 2024",
      highlights: [
        { label: "Humanitarian initiative leadership", text: "Led the planning and execution of a community-impact project supporting vulnerable groups, including organizing a visit to an elderly home with full logistical coordination." },
        { label: "Volunteer engagement & activity facilitation", text: "Directed volunteers, coordinated activities, and ensured meaningful interaction with residents, fostering social responsibility and community service." }
      ],
      links: []
    },
    {
      id: "2024-pes-day-team-lead",
      kind: "leadership",
      title: "Team Lead & Tunisia Representative",
      org: "IEEE PES Day 2024",
      units: ["PES"],
      start: "2024-03", end: "2024-06", period: "Mar – Jun 2024",
      highlights: [
        { label: "Ambassador team leadership", text: "Led a team of 30+ ambassadors through a selective recruitment process, providing continuous guidance, motivation, and performance evaluation." },
        { label: "Event promotion & coordination", text: "Oversaw task delegation, ensured consistent event promotion, and supported ambassadors with assistance and feedback throughout the PES Day 2024 campaign." }
      ],
      links: [
        { label: "Report", url: "https://drive.google.com/file/d/1mh_xYuSMb_iAJX5Pgwyp_JwjzW-6x1DP/view?usp=sharing" }
      ]
    },
    {
      id: "2024-tuned-7-debate-manager",
      kind: "leadership",
      title: "Debate Manager",
      org: "IEEE TunED (Tunisian Engineering Day) 7.0",
      units: ["Other"],
      start: "2024-08", end: "2024-11", period: "Aug – Nov 2024",
      highlights: [
        { label: "Debate design & session management", text: "Designed, organized, and oversaw all debate sessions, selecting impactful engineering-focused topics and coordinating with speakers, panelists, and moderators." },
        { label: "Logistics & audience engagement", text: "Managed logistics, co-moderated discussions, and facilitated audience interaction to ensure a structured, dynamic, and insightful debate experience." }
      ],
      links: []
    },

    /* ---------- 2025 ---------- */
    {
      id: "2025-iip-jc-mentor",
      kind: "leadership",
      title: "Mentor",
      org: "IEEE IAS IES PES (IIP) ENIT Student Branch Joint Chapter",
      units: ["IAS", "IES", "PES"],
      start: "2025", end: "2025", period: "Mandate 2025",
      highlights: [
        { label: "Strategic guidance & leadership development", text: "Mentored the executive team by providing strategic direction to ensure continuity, growth, and alignment with IEEE objectives while fostering leadership development and collaborative culture." },
        { label: "Chapter impact & knowledge transfer", text: "Supported event planning, member engagement, and innovation initiatives through mentorship and knowledge transfer, strengthening the chapter's long-term impact within the IEEE community." }
      ],
      links: []
    },
    {
      id: "2025-pes-tgm-6-congress-chairperson",
      kind: "leadership",
      title: "Congress Chairperson",
      org: "IEEE PES TGM 6.0 (Tunisia General Meeting)",
      units: ["PES"],
      start: "2025-01", end: "2025-09", period: "Jan – Sep 2025",
      highlights: [
        { label: "Organizing committee leadership", text: "Led a 30-member organizing committee, ensuring meticulous planning, structured coordination, and seamless execution of one of Tunisia's most prestigious IEEE PES national congresses." },
        { label: "Program impact & international engagement", text: "Brought together national and international participants, hosting distinguished IEEE speakers and fostering high-level knowledge exchange and professional growth." }
      ],
      links: [
        { label: "Report", url: "https://drive.google.com/file/d/1meK3aZ8QGMMfV8hTMldO4mkRXcWug-m7/view?usp=sharing" }
      ]
    },
    {
      id: "2025-pes-day-board-secretary",
      kind: "leadership",
      title: "Core Team Board Secretary",
      org: "IEEE PES Day 2025",
      units: ["PES"],
      start: "2025-02", end: "2025-07", period: "Feb – Jul 2025",
      highlights: [
        { label: "Committee coordination & documentation", text: "Prepared meeting agendas, documented minutes, and ensured clear communication across the organizing committee to maintain alignment and workflow efficiency." },
        { label: "Task tracking & deadline management", text: "Monitored task completion, tracked deadlines, and supported the smooth execution of PES Day initiatives by maintaining structure, organization, and timely follow-up." }
      ],
      links: [
        { label: "Report", url: "https://drive.google.com/file/d/1e1unU9YLt2oRq3V5Sc5birjk6MwXv1hk/view?usp=sharing" }
      ]
    },
    {
      id: "2025-pes-r8-syp-initiatives-volunteer",
      kind: "leadership",
      title: "Initiatives Volunteer",
      org: "IEEE PES R8 Students & Young Professionals (SYP)",
      units: ["PES", "R8", "YP"],
      start: "2025-05", end: "2025-12", period: "May – Dec 2025",
      highlights: [
        { label: "Regional initiative support", text: "Supported Region 8 programs promoting diversity, inclusion, and empowerment in the power and energy sector through awareness campaigns and coordinated outreach." },
        { label: "Student & YP engagement", text: "Assisted in organizing events and engaging students and young professionals to strengthen participation, representation, and community involvement across the region." }
      ],
      links: []
    },
    {
      id: "2025-dataport-africa-representative",
      kind: "leadership",
      title: "Africa Representative",
      org: "IEEE DataPort",
      units: ["DataPort"],
      start: "2025-08", period: "Aug 2025 – Present",
      highlights: [
        { label: "Platform promotion & outreach", text: "Promoted IEEE DataPort by raising awareness of its features and benefits through targeted outreach activities and engagement with students and researchers." },
        { label: "Conference representation & user support", text: "Represented DataPort at conferences and events through dedicated booths, supporting users in leveraging the platform and enhancing visibility and engagement." }
      ],
      links: []
    },

    /* ---------- 2026 ---------- */
    {
      id: "2026-r8-wie-pes-chapter-liaison",
      now: false, /* hidden from the "Next chapter" list only; the role stays in the book */
      kind: "leadership",
      title: "WIE PES Chapter Liaison Officer",
      org: "IEEE Region 8",
      units: ["R8", "WIE", "PES"],
      start: "2026-01", period: "Jan 2026 – Present",
      highlights: [
        { label: "Regional coordination & chapter support", text: "Supported and coordinated WIE activities across the IEEE PES SBCs of Tunisia Section by strengthening engagement, sharing best practices, and contributing to regional initiatives." },
        { label: "Strategic collaboration with R8 leadership", text: "Worked closely with IEEE WIE R8 leadership through regular coordination, proposals, and strategic activities to enhance chapter visibility and impact." }
      ],
      links: []
    },
    {
      id: "2026-deis-wie-content-writer",
      kind: "leadership",
      title: "Content Writer",
      org: "IEEE DEIS WIE 2026",
      units: ["DEIS", "WIE"],
      start: "2026-02", period: "Feb 2026 – Present",
      highlights: [
        { label: "Global communication", text: "Draft official announcements, reports, and event content for the IEEE DEIS WIE, collaborating with design and media teams to produce impactful narratives that highlight technical achievements, leadership, and community engagement." },
        { label: "Event hosting & committee representation", text: "Host events alongside fellow committee members, representing IEEE DEIS WIE in global initiatives and strengthening visibility, engagement, and outreach across the international community." }
      ],
      links: []
    },
    {
      id: "2026-yp-vitality-subcommittee-member",
      kind: "leadership",
      title: "Subcommittee Member",
      org: "IEEE YP Vitality Subcommittee",
      units: ["YP"],
      start: "2026-03", period: "Mar 2026 – Present",
      highlights: [
        { label: "YP sustainability & growth initiatives", text: "Drive the sustainability and expansion of IEEE YP Affinity Groups (AGs) by supporting the revival of dormant groups and enabling the formation of new ones through structured evaluation frameworks and targeted activation strategies." },
        { label: "Regional activation & strategic support", text: "Strengthen YP engagement across regions by contributing to strategic planning, assessing group vitality, and guiding targeted actions that enhance long-term participation and community resilience." }
      ],
      links: []
    },
    {
      id: "2026-pes-r8-scc-events-programs-coordinator",
      kind: "leadership",
      title: "Events & Programs Coordinator",
      org: "IEEE PES R8 Student Chapters Committee (SCC)",
      units: ["PES", "R8"],
      start: "2026-04", period: "Apr 2026 – Present",
      highlights: [
        { label: "Regional events & program leadership", text: "Lead the design and execution of impactful IEEE PES R8 events and programs that strengthen student chapter engagement, foster collaboration, and support knowledge sharing across the region." },
        { label: "Strategic alignment & community development", text: "Ensure alignment with IEEE PES strategic initiatives by coordinating activities that enhance chapter vitality, expand participation, and reinforce a cohesive regional student community." }
      ],
      links: []
    },
    {
      id: "2026-wie-ils-tunisia-program-comms-member",
      kind: "leadership",
      title: "Program & Communication Committee Member",
      org: "IEEE WIE International Leadership Summit (ILS) Tunisia 2026",
      units: ["WIE"],
      start: "2026-05", end: "2026-08", period: "May – Aug 2026",
      highlights: [
        { label: "Program coordination & communication", text: "Support the planning, organization, and execution of the IEEE WIE International Leadership Summit (ILS) Tunisia 2026 by contributing to program development, speaker coordination, and event structuring to ensure a high-impact leadership experience." },
        { label: "Strategic communication & stakeholder engagement", text: "Assist in managing internal and external communications, promoting engagement across participants, partners, and IEEE WIE communities while ensuring clear alignment with the summit's objectives and IEEE WIE values." }
      ],
      links: []
    },

    /* ---------- Ambassador roles ---------- */
    {
      id: "2023-pes-day-ambassador",
      kind: "ambassador",
      title: "Ambassador",
      org: "IEEE PES Day 2023",
      units: ["PES"],
      start: "2023", end: "2023", period: "2023",
      highlights: [
        { label: "Workshops & inter-chapter collaboration", text: "Organized 8 workshops, 2 events, and built collaborations with 7 SBCs in Tunisia and 2 SBCs in Egypt to expand PES Day outreach." },
        { label: "National recognition & impact", text: "Awarded IEEE PES Day 2023 Best Ambassador – Tunisia Section, ranking 1st out of 45+ candidates for exceptional dedication and performance." }
      ],
      links: []
    },
    {
      id: "2023-pes-tgm-4-ambassador",
      kind: "ambassador",
      title: "Ambassador",
      org: "IEEE PES TGM 4.0 (Tunisia General Meeting)",
      units: ["PES"],
      start: "2023", end: "2023", period: "2023",
      highlights: [
        { label: "Event promotion & visibility", text: "Promoted the congress across social media platforms to increase awareness and engagement." },
        { label: "Booth management & info sessions", text: "Set up booths and delivered informational sessions to strengthen participant outreach." }
      ],
      links: []
    },
    {
      id: "2024-yesist12-publicity-ambassador",
      kind: "ambassador",
      title: "Publicity Ambassador",
      org: "IEEE YESIST12 2024",
      units: ["Other"],
      start: "2024", end: "2024", period: "2024",
      highlights: [
        { label: "Social media promotion", text: "Advertised the event across diverse social media channels to boost visibility and participation." },
        { label: "Booths & awareness sessions", text: "Organized booths and hosted informative sessions to enhance event reach and engagement." }
      ],
      links: []
    },
    {
      id: "2024-ias-tam-4-ambassador",
      kind: "ambassador",
      title: "Ambassador",
      org: "IEEE IAS TAM 4.0 (Tunisia Annual Meeting)",
      units: ["IAS"],
      start: "2024", end: "2024", period: "2024",
      highlights: [
        { label: "Event publicity & outreach", text: "Promoted the event across multiple social media platforms to expand audience engagement." },
        { label: "Booth leadership & info delivery", text: "Managed booths and led informational sessions to raise awareness and participation." }
      ],
      links: []
    },
    {
      id: "2025-ias-pes-pac-publicity-ambassador",
      kind: "ambassador",
      title: "Publicity Ambassador",
      org: "IEEE IAS PES Power Africa Congress (PAC) 2025",
      units: ["IAS", "PES"],
      start: "2025", end: "2025", period: "2025",
      highlights: [
        { label: "Conference promotion", text: "Promoted the Power Africa Congress across social media to strengthen visibility and attract participants." },
        { label: "Media collaboration & campaign strategy", text: "Collaborated with the media team to film a promotional video for the conference and strategized additional campaigns to enhance event outreach and engagement." }
      ],
      links: []
    },
    {
      id: "2025-r8-entrepreneurship-week-ambassador",
      kind: "ambassador",
      title: "Ambassador",
      org: "IEEE R8 Entrepreneurship Week 2025",
      units: ["R8"],
      start: "2025", end: "2025", period: "2025",
      highlights: [
        { label: "Event leadership & coordination", text: "Led the planning, promotion, and execution of an Entrepreneurship Week event in collaboration with the IEEE R8 Entrepreneurship Committee." },
        { label: "Post-event reporting & competition support", text: "Managed post-event reporting, media sharing, and submissions for the regional startup pitch competition." }
      ],
      links: []
    }
  ],

  /* IEEE programs, challenges and conferences taken part in */
  events: [
    { id: "ev-ieeextreme-16", name: "IEEEXtreme 16.0", role: "Competitor", year: 2022 },
    { id: "ev-ieee-day-2022", name: "IEEE Day 2022", role: "Participant", year: 2022 },
    { id: "ev-ieee-day-2023", name: "IEEE Day 2023", role: "Participant", year: 2023 },
    { id: "ev-ieee-day-2024", name: "IEEE Day 2024", role: "Organizer", year: 2024 },
    { id: "ev-pes-day-2023", name: "IEEE PES Day 2023", role: "Participant + ambassador", year: 2023 },
    { id: "ev-pes-day-2024", name: "IEEE PES Day 2024", role: "Tunisia Representative + ambassador coordinator", year: 2024 },
    { id: "ev-pes-day-2025", name: "IEEE PES Day 2025", role: "Core Team Board Secretary", year: 2025 },
    { id: "ev-tsyp-10", name: "IEEE TSYP 10", role: "Competitor", year: 2022 },
    { id: "ev-tsyp-11", name: "IEEE TSYP 11", role: "Competitor", year: 2023 },
    { id: "ev-tsyp-12", name: "IEEE TSYP 12", role: "Competitor", year: 2024 },
    { id: "ev-tsyp-13", name: "IEEE TSYP 13", role: "Young Professional", year: 2025 },
    { id: "ev-iastam-3", name: "IEEE IASTAM 3.0", role: "Participant", year: 2023 },
    { id: "ev-iastam-4", name: "IEEE IASTAM 4.0", role: "Participant + ambassador", year: 2024 },
    { id: "ev-pestgm-3", name: "IEEE PESTGM 3.0", role: "Participant", year: 2022 },
    { id: "ev-pestgm-4", name: "IEEE PESTGM 4.0", role: "Participant + ambassador", year: 2023 },
    { id: "ev-pestgm-5", name: "IEEE PESTGM 5.0", role: "Participant + competitor + PES Day Tunisia Representative", year: 2024 },
    { id: "ev-pestgm-6", name: "IEEE PESTGM 6.0", role: "Congress chair", year: 2025 },
    { id: "ev-wieact-4", name: "IEEE WIEACT 4.0", role: "Participant", year: 2025 },
    { id: "ev-wieact-5", name: "IEEE WIEACT 5.0", role: "Speaker", year: 2026 },
    { id: "ev-yesist12-2024", name: "IEEE YESIST12 2024", role: "Participant + ambassador", year: 2024 },
    { id: "ev-wie-day-2023", name: "IEEE WIE Day 2023", role: "Participant", year: 2023 },
    { id: "ev-wie-day-2024", name: "IEEE WIE Day 2024", role: "Participant", year: 2024 },
    { id: "ev-icaige-2024", name: "IEEE ICAIGE 2024", role: "Participant + competitor", year: 2024 }
  ],

  /* Flagship conferences attended */
  flagships: [
    { id: "fl-r8-syp-2024", name: "IEEE R8 SYP 2024", place: "Grenoble, France", year: 2024, lat: 45.1885, lng: 5.7245 },
    { id: "fl-ies-syp-2024", name: "IEEE IES SYP 2024", place: "Hyderabad, India", year: 2024, lat: 17.385, lng: 78.4867 },
    { id: "fl-ies-syp-2025", name: "IEEE IES SYP 2025", place: "Tunis, Tunisia", year: 2025, lat: 36.8065, lng: 10.1815 },
    { id: "fl-ias-annual-2025", name: "IEEE IAS Annual Meeting 2025", place: "Taipei, Taiwan", year: 2025, lat: 25.033, lng: 121.5654 },
    { id: "fl-pes-gm-2025", name: "IEEE PES General Meeting 2025", place: "Austin, Texas, USA", year: 2025, lat: 30.2672, lng: -97.7431 },
    { id: "fl-pes-isgt-europe-2026", name: "IEEE PES ISGT Europe 2026", place: "Budapest, Hungary", year: 2026, lat: 47.4979, lng: 19.0402 }
  ],

  /* Awards and recognition */
  awards: [
    { id: "aw-ias-cmd-outstanding-member-2025", title: "IEEE IAS CMD Outstanding Member Award", when: "2025", detail: "Outstanding Student Branch Chapter Chair", tone: "gold", category: "individual", roleId: "2024-ias-pes-jc-chair" },
    { id: "aw-local-student-paper-contest-2024", title: "First Place, IEEE Local Student Paper Contest", when: "2024", detail: "Awarded to my paper “Integrating Smart Technology and Predictive Analytics: A Comprehensive Framework for Enhanced Energy Management and Sustainable Practice” in the Local Student Paper Contest 2024.", tone: "gold", category: "competitive" },
    { id: "aw-high-performing-sbc-2024", title: "IEEE PES High Performing Student Branch Chapter (HPSBCP) Award", when: "2024 mandate", detail: "Earned by the chapter while I chaired the IEEE IAS PES ENIT Student Branch Joint Chapter for the activities held in 2024 in my capacity as vice chair of IEEE PES ENIT Student Branch Chapter", tone: "blue", category: "chapter", roleId: "2023-pes-sbc-vice-chair" },
    { id: "aw-high-performing-sbc-2025", title: "IEEE PES High Performing Student Branch Chapter (HPSBCP) Award", when: "2025", detail: "Earned by the chapter while I mentored the IEEE IAS IES PES ENIT Student Branch Joint Chapter for the activities held in 2025 in my capacity as chair of IEEE IAS PES ENIT Student Branch Joint Chapter", roleId: "2024-ias-pes-jc-chair", tone: "blue", category: "chapter" },
    { id: "aw-pes-day-2023-best-ambassador", title: "IEEE PES Day 2023 Best Ambassador, Tunisia Section", when: "2023", detail: "Ranked 1st out of 45+ candidates", tone: "gold", category: "competitive", roleId: "2023-pes-day-ambassador" }
  ],

  /* Leadership programs and certifications */
  development: [
    {
      id: "dev-volt-2026",
      name: "IEEE VoLT 2026",
      provider: "IEEE MGA",
      status: "Ongoing (Sep – Dec 2026)",
      topics: ["Volunteer leadership", "Project management", "Mentoring & networking", "IEEE governance & operations"],
      links: []
    },
    {
      id: "dev-r8-yp-lead-2",
      name: "IEEE R8 YP LEAD 2.0",
      provider: "IEEE R8 YP",
      status: "Completed June 2026",
      topics: ["Leadership skills", "Personal & professional development", "IEEE's structure & resources"],
      links: [
        { label: "Certificate", url: "https://drive.google.com/file/d/11gxnWpZ5f_NBY4BGLbRvuIzgv_wyF1wh/view?usp=sharing" }
      ]
    },
    {
      id: "dev-aspire-leaders",
      name: "Aspire Leaders Program",
      provider: "Aspire Institute & Harvard Business School",
      status: "Completed August 2024",
      topics: ["Leadership skills", "Personal & professional development", "Project management"],
      links: [
        { label: "Certificate", url: "https://drive.google.com/file/d/1aElfbGKY6GkDAyz_cfaq0ckV6T3hQgDq/view?usp=sharing" }
      ]
    },
    {
      id: "dev-mckinsey-forward",
      name: "McKinsey Forward Program",
      provider: "McKinsey & Company",
      status: "Completed April 2024",
      topics: ["Problem solving", "Communication skills", "Leadership skills", "Technology proficiency"],
      links: [
        { label: "Certificate", url: "https://drive.google.com/file/d/1_O0cAJBCh9B1xfxQwK_yQFvH_iKYNQRe/view?usp=sharing" }
      ]
    }
  ]
};
