// ─────────────────────────────────────────────────────────────
// PROJECTS — the only place you need to edit to add a project.
//
// HOW TO ADD A PROJECT
//   1. Put a screenshot in  public/assets/  (landscape, ~1200×750 px).
//   2. Copy one { ... } block below, paste it where you want it in
//      the list (order here = order on the website), and edit it.
//   3. Leave a link as "" if you don't have it — that button hides.
//
// FIELDS
//   title    Project name
//   tagline  A few words saying what it is
//   image    Path to the screenshot, e.g. "assets/my-project.png"
//   summary  One sentence: what it does and who it is for
//   built    2–3 bullets: what YOU built (start with a verb)
//   tags     Technologies used
//   live     URL of the running website ("Live Demo" button)
//   video    URL of a demo video ("Watch Demo" button)
//   github   URL of the source code ("GitHub" button)
// ─────────────────────────────────────────────────────────────
const PROJECTS = [
  {
    title: "MODA Shop",
    tagline: "AI-powered fashion e-commerce",
    image: "assets/moda-shop.webp",
    summary:
      "A full-stack fashion store where customers browse, search and buy, with an AI shopping assistant for shoppers and an AI description writer for admins.",
    built: [
      "AI shopping assistant: Google Gemini turns a customer's question into search filters, Laravel queries MySQL, and the reply uses only real products, so it never invents items.",
      "AI product description generator in the admin panel, with human review before saving and a tone that adapts to the price.",
      "Complete store: cart, wishlist, coupons, order tracking, eSewa (signed with HMAC-SHA256) and Cash on Delivery checkout, plus an admin dashboard with a sales chart.",
    ],
    tags: ["Laravel", "PHP", "MySQL", "Google Gemini API", "Bootstrap", "JavaScript"],
    live: "",
    video: "https://youtu.be/cHeJZ9gPgvw",
    github: "https://github.com/Pawan-sys-hub/Moda-Shop",
  },
  {
    title: "NagrikSewa",
    tagline: "Community issue tracker",
    image: "assets/nagriksewa.webp",
    summary:
      "A web platform where residents report local problems and follow them until they are fixed, helping citizens and local authorities work together.",
    built: [
      "Issue reporting across 8 categories (roads, water, electricity, waste and more) with status tracking: pending → in progress → resolved.",
      "Admin dashboard to manage issues and users, update statuses and view issue statistics.",
      "PHP API endpoints for login, issues and users, with session authentication, user/admin roles and a MySQL database with activity logs.",
    ],
    tags: ["PHP", "MySQL", "JavaScript", "HTML", "CSS"],
    live: "",
    video: "https://youtu.be/l0J9IMWnrLk",
    github: "https://github.com/Pawan-sys-hub/Community-Issue-tracker-",
  },
  {
    title: "Indoor Plant Store — AI",
    tagline: "Plant e-commerce",
    image: "assets/indoor-plant.webp",
    summary:
      "A full-stack e-commerce store for indoor plants, with an AI assistant to help customers find the right plant and an admin panel to manage products, orders and users.",
    built: [
      "Product catalogue with categories, shopping cart, orders and customer reviews.",
      "eSewa payment integration with signed requests and success/failure handling.",
      "Admin panel to manage products, orders, users and store settings.",
    ],
    tags: ["Laravel", "PHP", "MySQL", "Blade", "eSewa"],
    live: "",
    video: "https://youtu.be/DafRq_cHyfA",
    github: "https://github.com/Pawan-sys-hub/INDOORPLANT",
  },
    {
    title: "CEMS — College Event Management System",
    tagline: "Campus events platform (in progress)",
    image: "assets/cems.png",
    summary:
      "A full-stack web app that brings every campus event into one place: students discover and register for events, organizers check attendees in by scanning QR tickets, and admins track participation on live dashboards.",
    built: [
      "Custom design system with reusable Jinja2 components (event cards, stat tiles, progress rings, buttons).",
      "Role-based layouts for students, organizers and admins, with a shared sidebar, top bar and public home page.",
      "Planned: event search and filters, one-tap registration, QR ticket check-in and Chart.js analytics.",
    ],
    tags: ["Python", "Flask", "Jinja2", "Bootstrap 5", "Chart.js", "html5-qrcode"],
    live: "",
    video: "https://youtu.be/UuRb-OYS7zc",
    github: "https://github.com/Pawan-sys-hub/College_Event_Management_System-",
  },
  {
    title: "Sharir — 3D Human Body Explorer",
    tagline: "Interactive 3D anatomy for MBBS students",
    image: "assets/sharir.png",
    summary:
      "A free, in-browser 3D human body that medical students can turn, zoom and peel layer by layer. Tap or search any of 1,650 parts to read its origin, insertion, action, nerve and blood supply, with clinical notes, guided tours and a quiz. No sign-up, works on phone and computer.",
    built: [
      "Three.js (WebGL) scene with OrbitControls and custom GLSL shaders for a beating heart, breathing lungs, blood flow, nerve signals, muscle contraction and a selection glow.",
      "Fast picking across 1,650 parts with three-mesh-bvh; glTF models with Meshopt compression load per layer on demand (skin, bones, muscles, organs, vessels, nerves).",
      "Hand-written anatomy database, search, floating labels, guided tours and a scored quiz, in plain HTML/CSS/JS with a phone-first layout. 3D anatomy from BodyParts3D © DBCLS (CC BY 4.0).",
    ],
    tags: ["JavaScript", "Three.js", "WebGL", "GLSL", "three-mesh-bvh", "glTF / Meshopt"],
    live: "https://pawan-sys-hub.github.io/sharir/",
    video: "https://youtu.be/LDy8YT2MwvY",
    github: "https://github.com/Pawan-sys-hub/pawan-sys-hub.github.io",
  },
    {
    title: "Sahi Bato — Safe Migration Helper for Nepali Workers",
    tagline: "Scam check for migrant workers (live)",
    image: "assets/sahi-bato.png",
    summary:
      "A Nepali-first website, with an English version, that helps migrant workers and their families avoid recruitment and loan scams. In a few minutes they can check an agency, compare a fee with the legal limit for their country, and review their contract before they pay or borrow.",
    built: [
      "Five private checking tools: agency search (Fuse.js fuzzy search with links to official DoFE records), fee and loan check with live warnings such as Malaysia's recruitment halt, contract checklist, printable receipt, and an optional scam report.",
      "Guides for 12 destination countries (legal fee, minimum salary, current status), common scam patterns, workers' rights and an FAQ, each with sources and the date checked, in Nepali and English.",
      "Privacy by design: no accounts and no personal data; checks run on the user's phone, and the optional report goes to Supabase only after a ticked consent box.",
    ],
    tags: ["Astro", "TypeScript", "Fuse.js", "Supabase", "Vercel", "i18n (Nepali / English)"],
    live: "https://sahi-bato.vercel.app/",
    video: "https://youtu.be/b_J2GmCPbE8",
    github: "https://github.com/Pawan-sys-hub/Sahi-Bato",
  },

];
