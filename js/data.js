/* All portfolio content lives here. */
window.DATA = {
  sections: [
    { id: "home",         code: "MAP",  title: "Quote",        icon: "quote"   },
    { id: "about",        code: "DES",  title: "Profile",      icon: "doc"     },
    { id: "skills",       code: "PORT", title: "Holdings",     icon: "pie"     },
    { id: "projects",     code: "GIP",  title: "Positions",    icon: "candles" },
    { id: "experience",   code: "HIST", title: "Experience",   icon: "line"    },
    { id: "achievements", code: "ANR",  title: "Track record", icon: "star"    },
    { id: "services",     code: "BOOK", title: "What I build", icon: "book"    },
    { id: "contact",      code: "MSG",  title: "Contact",      icon: "ticket"  },
    { id: "outro",        code: "BELL", title: "Closing",      icon: "bell"    }
  ],

  news: [
    "REVENUE FLOW: 30/60/90-day cash-flow projection and MY tax estimators for Malaysian SMEs",
    "FACE2GO: Touch 'n Go payments verified by live face capture on AWS Rekognition, built at FinHack",
    "CURSOR BUDDY: Ctrl+Shift+Space opens an AI bubble at your cursor (Rust + Tauri, Windows-native)",
    "ECOSYSTEMOS AI: Gemini-powered matching for startups, mentors and investors",
    "LINGUAFOX: English-learning RPG with monster catching, inspired by Pokémon FireRed",
    "REPLOG: native Android gym logger written in Kotlin",
    "Open to internships, hackathon teams and freelance work (press 8 for contact)",
    "Press M to play Call It"
  ],

  classes: {
    WEB:  { label: "Web & frontend",   color: "#f59e0b" },
    DATA: { label: "Backend & data",   color: "#22c55e" },
    AI:   { label: "AI / ML",          color: "#818cf8" },
    SYS:  { label: "Systems & mobile", color: "#38bdf8" },
    DSGN: { label: "Design",           color: "#f472b6" }
  },

  skills: [
    { sym: "NEXT", name: "Next.js",      cls: "WEB",  w: 10, note: "React framework behind Revenue Flow: server rendering, static generation and full-stack routes." },
    { sym: "TS",   name: "TypeScript",   cls: "WEB",  w: 9,  note: "Static types over JavaScript. Most of my recent projects are written in it." },
    { sym: "PY",   name: "Python",       cls: "DATA", w: 9,  note: "Main language for backend scripts, trading bots, sentiment pipelines and data work." },
    { sym: "PSQL", name: "PostgreSQL",   cls: "DATA", w: 7,  note: "Relational database behind Revenue Flow and Face2Go." },
    { sym: "JS",   name: "JavaScript",   cls: "WEB",  w: 7,  note: "Powers LinguaFox, Face2Go, and this site (plain JS with no build step)." },
    { sym: "RCT",  name: "React",        cls: "WEB",  w: 6,  note: "Component model under every Next.js app I build." },
    { sym: "GIT",  name: "Git",          cls: "DATA", w: 5,  note: "Version control across 20+ public repos, branching and PR workflows." },
    { sym: "PRSM", name: "Prisma",       cls: "DATA", w: 5,  note: "ORM in Revenue Flow for schema, migrations, seeding and type-safe queries." },
    { sym: "DOCK", name: "Docker",       cls: "DATA", w: 5,  note: "Postgres in compose and reproducible dev environments for Revenue Flow and Face2Go." },
    { sym: "TWND", name: "Tailwind CSS", cls: "WEB",  w: 4,  note: "Utility-first CSS framework for shipping app UIs quickly." },
    { sym: "TRCH", name: "PyTorch",      cls: "AI",   w: 4,  note: "FinBERT sentiment experiments and transformer fine-tuning." },
    { sym: "TF",   name: "TensorFlow",   cls: "AI",   w: 3,  note: "TensorFlow / Keras for time-series (LSTM) and deep learning experiments." },
    { sym: "JPYT", name: "Jupyter",      cls: "AI",   w: 3,  note: "Prototyping ML notebooks: heart-disease case study, LSTM experiments and data exploration." },
    { sym: "RUST", name: "Rust",         cls: "SYS",  w: 3,  note: "Used in Cursor Buddy for native Windows hooks and low-overhead runtime performance." },
    { sym: "HTML", name: "HTML",         cls: "WEB",  w: 3,  note: "Semantic document structure and accessible landmarks." },
    { sym: "CSS",  name: "CSS",          cls: "WEB",  w: 3,  note: "Hand-written responsive layouts without a CSS framework on this portfolio." },
    { sym: "FGMA", name: "Figma",        cls: "DSGN", w: 3,  note: "Mocking up dashboards and landing pages before writing code." },
    { sym: "KTLN", name: "Kotlin",       cls: "SYS",  w: 2,  note: "Used to build RepLog, a native Android workout-tracking app." },
    { sym: "JAVA", name: "Java",         cls: "SYS",  w: 2,  note: "University Course Registration System and Retail Inventory Management System." },
    { sym: "CPP",  name: "C++",          cls: "SYS",  w: 2,  note: "Coursework, algorithms and performance-focused assignments." },
    { sym: "CSHP", name: "C#",           cls: "SYS",  w: 2,  note: "Quant trading bot experiments." },
    { sym: "PHP",  name: "PHP",          cls: "DATA", w: 2,  note: "Read2Rent full-stack rental app with server-rendered pages." },
    { sym: "SASS", name: "Sass",         cls: "WEB",  w: 1,  note: "Variables, partials and nesting on earlier frontend work." }
  ],

  projects: [
    {
      sym: "RVFL", name: "Revenue Flow", featured: true, status: "Private",
      context: "Founder project (2025–now)", seed: 11, trend: 0.9,
      summary: "Financial intelligence platform for Malaysian SMEs: forecasting, cash flow and an AI advisor.",
      thesis: "Small businesses in Malaysia often track finances in spreadsheets and guess at next month. Revenue Flow turns transaction history into forecasts, cash-flow projections and plain-language explanations.",
      points: [
        "Revenue forecasting with moving averages, exponential smoothing and regression (backtested)",
        "30/60/90-day cash-flow projection",
        "Business health score and Malaysian tax estimators",
        "CSV import for existing ledgers",
        "AI advisor via OpenAI, with an offline fallback"
      ],
      stack: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "OpenAI", "Docker"],
      link: null, linkNote: "Private repo (demo available on request)",
      git: {
        private: true,
        label: "Private repository · Active build",
        meta: "Next.js · TypeScript · 2025–now",
        entries: [
          { tag: "CORE", date: "Active", msg: "Backtested revenue forecasting (moving averages, exponential smoothing, regression)" },
          { tag: "FLOW", date: "Active", msg: "30/60/90-day cash-flow projection & CSV ledger import" },
          { tag: "MY",   date: "Active", msg: "Business health score & Malaysian SME tax estimators" },
          { tag: "AI",   date: "Active", msg: "OpenAI financial advisor with deterministic offline fallback" }
        ]
      }
    },
    {
      sym: "F2GO", name: "Face2Go", status: "Public",
      context: "FinHack build", seed: 23, trend: 0.6,
      summary: "Biometric payment layer for Touch 'n Go wallets.",
      thesis: "Pay with face verification instead of opening a phone wallet. Face2Go adds a live biometric check in front of Touch 'n Go wallet payments.",
      points: [
        "Live face capture verified through AWS Rekognition",
        "Fallback passcode when face verification fails",
        "PostgreSQL ledger via Prisma, containerised with Docker"
      ],
      stack: ["JavaScript", "AWS Rekognition", "PostgreSQL", "Prisma", "Docker"],
      link: "https://github.com/aniqamrin/Face2Go-TnG-Finhack",
      git: {
        repo: "aniqamrin/Face2Go-TnG-Finhack", branch: "main", lang: "JavaScript", total: 6, updated: "2026-04-30",
        commits: [
          { sha: "485508e", date: "2026-04-26", msg: "Fix Rekognition fallback issue, enforce real AWS verification, improve FacePay flow" },
          { sha: "32ebe17", date: "2026-04-26", msg: "Reimplement agentic AI with Bedrock + improved verification flow + receipt UI" },
          { sha: "1d91145", date: "2026-04-25", msg: "Final: Agentic AI payment flow with Rekognition + Bedrock + receipt UI" },
          { sha: "c32f61f", date: "2026-04-25", msg: "Overwrite with fixed Face2Go system" }
        ]
      }
    },
    {
      sym: "ECOS", name: "EcosystemOS AI", status: "Public",
      context: "BWAI hackathon build", seed: 37, trend: 0.7,
      summary: "Platform matching startups, mentors and investors.",
      thesis: "Founders spend weeks searching for the right mentor or investor. EcosystemOS AI matches them and maps relationships across the network.",
      points: [
        "Startup, mentor and investor matching powered by Google Gemini",
        "Relationship graph across ecosystem participants",
        "Built with Next.js 15 and PostgreSQL during the hackathon"
      ],
      stack: ["Next.js 15", "TypeScript", "Gemini AI", "PostgreSQL"],
      link: "https://github.com/aniqamrin/BWAI_HACKATHON",
      git: {
        repo: "aniqamrin/BWAI_HACKATHON", branch: "main", lang: "TypeScript", total: 20, updated: "2026-05-22",
        commits: [
          { sha: "937f15b", date: "2026-05-17", msg: "feat: UI updates, audit doc, and dependency installs after pull" },
          { sha: "f4df131", date: "2026-05-16", msg: "final push with live" },
          { sha: "81b3cdb", date: "2026-05-16", msg: "gemini works" },
          { sha: "eb54d19", date: "2026-05-16", msg: "fix: correct bcrypt passwords + new features from collaborator" }
        ]
      }
    },
    {
      sym: "CBDY", name: "Cursor Buddy", status: "Public",
      context: "Windows desktop app", seed: 41, trend: 0.8,
      summary: "Windows-native AI assistant triggered at your cursor.",
      thesis: "Switching windows to a browser chat breaks focus. Cursor Buddy opens directly at your cursor with context from your screen.",
      points: [
        "Ctrl+Shift+Space opens a compact overlay at the cursor",
        "Captures screen context with OCR",
        "Streams responses from OpenAI and Gemini",
        "Tauri shell backed by a Rust core"
      ],
      stack: ["Rust", "Tauri", "TypeScript", "OpenAI", "Gemini"],
      link: "https://github.com/aniqamrin/cursor-buddy",
      git: {
        repo: "aniqamrin/cursor-buddy", branch: "master", lang: "Rust", total: 10, updated: "2026-08-25",
        commits: [
          { sha: "123391f", date: "2026-08-25", msg: "feat(vision): screen-context indicator chip, WinRT thread init, OCR grace-wait + TTL" },
          { sha: "08aff3a", date: "2026-08-25", msg: "feat(app): Tauri wiring — tray menu, global hotkey, IPC commands, events, app state" },
          { sha: "26f745f", date: "2026-08-25", msg: "feat(vision): screen-region capture (GDI, in-memory) + Windows.Media.Ocr" },
          { sha: "bb8d2f4", date: "2026-08-25", msg: "feat(storage): SQLite persistence (WAL) for settings/conversations/messages" }
        ]
      }
    },
    {
      sym: "LFOX", name: "LinguaFox", status: "Public",
      context: "Browser game", seed: 53, trend: 0.5,
      summary: "English-learning RPG with monster catching.",
      thesis: "Vocabulary drills get repetitive fast. LinguaFox wraps English practice inside a monster-catching RPG inspired by Pokémon FireRed.",
      points: [
        "Overworld exploration and monster catching",
        "Language questions integrated directly into battles",
        "Plain JavaScript, runs directly in the browser"
      ],
      stack: ["JavaScript", "Game Dev"],
      link: "https://github.com/aniqamrin/linguafox",
      git: {
        repo: "aniqamrin/linguafox", branch: "main", lang: "JavaScript", total: 10, updated: "2026-06-22",
        commits: [
          { sha: "242c1b2", date: "2026-06-22", msg: "Update description" },
          { sha: "334722e", date: "2026-06-22", msg: "Fix audio spam, God Mode, remove Pokédex, China-friendly backend" },
          { sha: "c95ecd3", date: "2026-06-21", msg: "Polish graphics to Pokémon FireRed style" },
          { sha: "fed6144", date: "2026-06-20", msg: "Add MMORPG system: classes, XP, rank battles, achievements" }
        ]
      }
    },
    {
      sym: "RPLG", name: "RepLog", status: "Public",
      context: "Android app", seed: 67, trend: 0.4,
      summary: "Native Android gym workout logger.",
      thesis: "A focused mobile app for recording sets and reps and checking whether your lifts are progressing.",
      points: [
        "Log reps and sets by exercise",
        "Track weight progression across sessions",
        "Written natively in Kotlin for Android"
      ],
      stack: ["Kotlin", "Android"],
      link: "https://github.com/aniqamrin/RepLog",
      git: {
        repo: "aniqamrin/RepLog", branch: "main", lang: "Kotlin", total: 8, updated: "2026-08-24",
        commits: [
          { sha: "d510d8f", date: "2026-08-24", msg: "App: auto step tracking via sensor, Social tab with friends + volume leaderboards" },
          { sha: "77950d9", date: "2026-08-24", msg: "Backend: friend system + leaderboards, sync workout volume" },
          { sha: "5f3a0d1", date: "2026-08-24", msg: "Add bring-your-own AI key: direct provider calls from app, Settings AI card" },
          { sha: "d60d0ab", date: "2026-08-24", msg: "Add backend: auth, cloud sync, AI coach (chat + food vision)" }
        ]
      }
    }
  ],

  experience: [
    {
      event: "2022–NOW", title: "Final Year Degree Student", org: "University",
      text: "Computer Science / AI. Coursework across software engineering, databases, machine learning and mobile development (Kotlin, Python, JavaScript).",
      tag: "20+ public repos"
    },
    {
      event: "6 MO", title: "Web Developer", org: "Virtual Guards",
      text: "Built responsive websites and client dashboards using HTML, CSS, JavaScript and modern frontend tooling, shipping real deployments.",
      tag: "Industry experience"
    },
    {
      event: "2025–NOW", title: "Founder & Full-Stack Developer", org: "Revenue Flow",
      text: "Building a financial intelligence platform for Malaysian SMEs: backtested forecasting, cash-flow projections, health scoring, MY tax estimators, CSV import and an AI advisor.",
      tag: "Active flagship"
    }
  ],

  ratings: [
    { cat: "Founder",        title: "Revenue Flow",                  sub: "2025–now",              text: "Designed and building a full-stack financial intelligence platform for Malaysian SMEs." },
    { cat: "FinHack",        title: "Face2Go",                       sub: "Hackathon build",       text: "Built a biometric Touch 'n Go wallet payment layer with AWS Rekognition and a Postgres ledger." },
    { cat: "BWAI Hackathon", title: "EcosystemOS AI",                sub: "Hackathon build",       text: "Built a Gemini-powered platform matching startups with mentors and investors." },
    { cat: "Open source",    title: "20+ public repositories",       sub: "github.com/aniqamrin",  text: "Rust desktop tools, Kotlin Android apps, Next.js web apps, ML notebooks and trading bots." },
    { cat: "Industry",       title: "Web Developer at Virtual Guards", sub: "6 months",            text: "Shipped responsive websites and dashboards for client requirements and production deployments." },
    { cat: "Platforms",      title: "Four platforms shipped",        sub: "Web, Android, Win, JS", text: "Web (Revenue Flow), Android (RepLog), Windows desktop (Cursor Buddy) and browser game (LinguaFox)." }
  ],

  book: [
    { bid: "A 24–48h hackathon slot",   ask: "Hackathon builds",    desc: "Scoping fast, coding under time constraints, and shipping a working demo before judging.", stock: "Available" },
    { bid: "Real data and a question",  ask: "AI & ML prototypes",  desc: "LSTM forecasting, FinBERT sentiment analysis, and AI tools grounded in real datasets.", stock: "Available" },
    { bid: "A brief and a deadline",    ask: "Full-stack web apps", desc: "Dashboards and web apps using Next.js, TypeScript, PostgreSQL and Prisma.", stock: "Available" },
    { bid: "An internship opening",     ask: "Software / AI intern",desc: "Final-year student with 6 months of industry experience and shipped full-stack projects.", stock: "By inquiry" }
  ]
};
