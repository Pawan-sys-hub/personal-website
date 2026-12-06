// ── Year in footer ────────────────────────────────────────────
document.querySelector("#year").textContent = new Date().getFullYear();

// ── Light / dark theme toggle ─────────────────────────────────
// The starting theme is set by the small script in <head>.
const themeButton = document.querySelector(".theme-toggle");
const themeColor = document.querySelector('meta[name="theme-color"]');

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeButton.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
  themeColor.content = theme === "dark" ? "#0b1120" : "#f8fafc";
}

applyTheme(document.documentElement.dataset.theme || "dark");

themeButton.addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(next);
  try { localStorage.setItem("theme", next); } catch (e) { /* private mode: ignore */ }
});

// ── Navbar gets a bottom border once you scroll ───────────────
const header = document.querySelector(".site-header");
const updateHeader = () => header.classList.toggle("scrolled", window.scrollY > 8);
updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });

// ── Mobile navigation toggle ──────────────────────────────────
const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav-links");

menuButton.addEventListener("click", () => {
  const open = menuButton.getAttribute("aria-expanded") !== "true";
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  nav.classList.toggle("open", open);
});

// Close the menu when a link is clicked
nav.querySelectorAll("a").forEach(link =>
  link.addEventListener("click", () => {
    nav.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open menu");
  })
);

// ── Hero ──────────────────────────────────────────────────────
const heroReduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Run once the intro animation has finished (or straight away).
function afterIntro(callback) {
  let done = false;
  const run = () => { if (!done) { done = true; callback(); } };
  if (document.documentElement.classList.contains("ready") || heroReduce) return run();
  document.addEventListener("intro:done", run, { once: true });
  setTimeout(run, 5500); // safety net
}

// Split the name into letters that rise in one by one. The real text
// stays available to screen readers.
const heroName = document.querySelector(".hero-name");
if (heroName && !heroReduce) {
  const text = heroName.textContent;
  heroName.setAttribute("aria-label", text);
  heroName.textContent = "";
  [...text].forEach((char, i) => {
    const span = document.createElement("span");
    span.className = "ch";
    span.setAttribute("aria-hidden", "true");
    span.textContent = char === " " ? " " : char;
    span.style.setProperty("--i", i);
    heroName.append(span);
  });
  heroName.classList.add("split");
  // Give each letter its slice of one shared gradient.
  const placeLetters = () => {
    const total = heroName.getBoundingClientRect().width;
    heroName.style.setProperty("--nw", `${Math.round(total * 2.2)}px`);
    const left = heroName.getBoundingClientRect().left;
    heroName.querySelectorAll(".ch").forEach(ch =>
      ch.style.setProperty("--x", `${ch.getBoundingClientRect().left - left}px`)
    );
  };
  placeLetters();
  addEventListener("resize", placeLetters);
  document.fonts?.ready.then(placeLetters);
}

// "I build ___" — words decode from random characters, one after another.
const rotator = document.querySelector("#rotator");
if (rotator && !heroReduce) {
  const words = rotator.dataset.words.split("|");
  const glyphs = "01<>/{}[]#$%&*+=?";
  let index = 0;
  const scrambleTo = word => {
    const start = performance.now();
    const from = rotator.textContent;
    const length = Math.max(from.length, word.length);
    rotator.classList.add("scrambling");
    (function step(now) {
      const t = Math.min((now - start) / 650, 1);
      const solved = Math.floor(t * word.length);
      let out = word.slice(0, solved);
      for (let i = solved; i < Math.round(length - (length - word.length) * t); i++) {
        out += word[i] === " " ? " " : glyphs[(Math.random() * glyphs.length) | 0];
      }
      rotator.textContent = out;
      if (t < 1) requestAnimationFrame(step);
      else {
        rotator.textContent = word;
        rotator.classList.remove("scrambling");
      }
    })(start);
  };
  afterIntro(() => setInterval(() => {
    if (document.hidden) return;
    index = (index + 1) % words.length;
    scrambleTo(words[index]);
  }, 2800));
}

// Stats count up. The skills total comes from data/skills.js.
const skillTotal = document.querySelector("#skill-total");
if (skillTotal && typeof SKILL_GROUPS !== "undefined") {
  skillTotal.dataset.count = SKILL_GROUPS.reduce((n, g) => n + g.skills.length, 0);
}
afterIntro(() => {
  document.querySelectorAll(".hero-stats [data-count]").forEach((el, i) => {
    const target = Number(el.dataset.count);
    const prefix = el.dataset.prefix || "";
    const pad = prefix ? 2 : 0;
    const show = n => (el.textContent = prefix + String(n).padStart(pad, "0"));
    if (heroReduce) return show(target);
    const start = performance.now() + 500 + i * 150;
    (function step(now) {
      const t = Math.max(0, Math.min((now - start) / 1300, 1));
      show(Math.round(target * (1 - Math.pow(1 - t, 3))));
      if (t < 1) requestAnimationFrame(step);
    })(performance.now());
  });
});

// Portrait tilts with the cursor; chips and the code card drift.
const heroPhoto = document.querySelector("#hero-photo");
if (heroPhoto && !heroReduce && matchMedia("(pointer: fine)").matches) {
  const hero = document.querySelector(".hero");
  hero.addEventListener("pointermove", e => {
    const r = heroPhoto.getBoundingClientRect();
    const x = (e.clientX - (r.left + r.width / 2)) / innerWidth;
    const y = (e.clientY - (r.top + r.height / 2)) / innerHeight;
    heroPhoto.style.setProperty("--px", (x * 2).toFixed(3));
    heroPhoto.style.setProperty("--py", (y * 2).toFixed(3));
  });
  heroPhoto.addEventListener("pointermove", e => {
    const r = heroPhoto.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    heroPhoto.style.setProperty("--ry", `${((x - 0.5) * 14).toFixed(2)}deg`);
    heroPhoto.style.setProperty("--rx", `${((0.5 - y) * 12).toFixed(2)}deg`);
    heroPhoto.style.setProperty("--gx", `${(x * 100).toFixed(1)}%`);
    heroPhoto.style.setProperty("--gy", `${(y * 100).toFixed(1)}%`);
  });
  heroPhoto.addEventListener("pointerleave", () => {
    heroPhoto.style.setProperty("--ry", "0deg");
    heroPhoto.style.setProperty("--rx", "0deg");
  });
  hero.addEventListener("pointerleave", () => {
    heroPhoto.style.setProperty("--px", 0);
    heroPhoto.style.setProperty("--py", 0);
  });
}

// Code card types a few snippets in a loop.
const codeTyped = document.querySelector("#code-typed");
if (codeTyped) {
  const snippets = [
    'pawan.build({ stack: "Laravel", ai: true });',
    'const reply = await gemini.ask("find a jacket");',
    'return idea.ship(); // from DB to UI',
  ];
  const escape = t => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const highlight = t => escape(t)
    .replace(/(\/\/.*)$/, '<span class="c">$1</span>')
    .replace(/("[^"]*"?)/g, '<span class="s">$1</span>')
    .replace(/\b(const|await|return|true|false)\b/g, '<span class="k">$1</span>');
  if (heroReduce) {
    codeTyped.innerHTML = highlight(snippets[0]);
  } else {
    let s = 0;
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    afterIntro(async () => {
      await sleep(900);
      for (;;) {
        const text = snippets[s];
        for (let i = 1; i <= text.length; i++) {
          codeTyped.innerHTML = highlight(text.slice(0, i));
          await sleep(38 + Math.random() * 40);
        }
        await sleep(2600);
        for (let i = text.length; i >= 0; i -= 2) {
          codeTyped.innerHTML = highlight(text.slice(0, i));
          await sleep(14);
        }
        await sleep(350);
        s = (s + 1) % snippets.length;
      }
    });
  }
}

// ── Project showcase (data comes from data/projects.js) ──────
// Each project is a large row: the cover poster shown in full on a
// "stage" lit by its own colours, and the details beside it.

// Small helper: create an element with a class and text
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

const ICONS = {
  play: '<svg viewBox="0 0 24 24" aria-hidden="true" class="filled"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.6-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z"/></svg>',
  github: '<svg viewBox="0 0 24 24" aria-hidden="true" class="filled"><path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.08c-3.1.67-3.75-1.32-3.75-1.32-.5-1.28-1.24-1.62-1.24-1.62-1.02-.7.08-.68.08-.68 1.13.08 1.72 1.16 1.72 1.16 1 1.76 2.62 1.25 3.26.96.1-.75.39-1.25.7-1.54-2.47-.28-5.07-1.23-5.07-5.5 0-1.21.43-2.21 1.15-2.99-.11-.28-.5-1.42.11-2.96 0 0 .95-.3 3.05 1.14a10.6 10.6 0 0 1 5.56 0c2.1-1.44 3.05-1.14 3.05-1.14.61 1.54.23 2.68.12 2.96.72.78 1.15 1.78 1.15 2.99 0 4.28-2.6 5.22-5.09 5.5.4.35.75 1.03.75 2.08v3.09c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z"/></svg>',
  live: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
};

// "https://youtu.be/ID" or "youtube.com/watch?v=ID" → "ID"
function youtubeId(url) {
  const match = /(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/.exec(url || "");
  return match ? match[1] : null;
}

function actionLink(url, label, icon, style) {
  const a = el("a", "button " + style);
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  a.innerHTML = ICONS[icon];
  a.append(label);
  return a;
}

function projectShowcase(project, index, total) {
  const number = String(index + 1).padStart(2, "0");
  const videoId = youtubeId(project.video);
  const hasAI = project.tags.some(t => /gemini|ai\b|openai|llm/i.test(t)) || /\bAI\b/.test(project.title + " " + project.tagline + " " + project.summary);

  const row = el("article", "showcase" + (index % 2 ? " flip" : ""));
  row.style.setProperty("--cover", `url("${project.image}")`);

  // ── Stage: blurred colour glow + the full poster
  const stage = el("div", "showcase-stage");
  stage.append(el("span", "stage-glow"));
  stage.append(el("span", "stage-grid"));
  stage.append(el("span", "stage-number", number));

  const frame = el("div", "poster");
  const img = el("img");
  img.src = project.image;
  img.alt = `Cover of ${project.title}: ${project.tagline}`;
  img.loading = "lazy";
  img.decoding = "async";
  frame.append(img, el("span", "poster-shine"));
  stage.append(frame);

  if (videoId) {
    const play = el("button", "stage-play");
    play.type = "button";
    play.setAttribute("aria-label", `Play the ${project.title} demo video`);
    play.innerHTML = ICONS.play + "<span>Watch demo</span>";
    play.addEventListener("click", () => openVideo(videoId, project.title));
    stage.append(play);
  }
  row.append(stage);

  // ── Details
  const info = el("div", "showcase-info");

  const meta = el("div", "showcase-meta");
  meta.append(el("span", "showcase-count", `${number} / ${String(total).padStart(2, "0")}`));
  meta.append(el("span", "showcase-tagline", project.tagline));
  if (hasAI) meta.append(el("span", "showcase-ai", "AI inside"));
  info.append(meta);

  info.append(el("h3", "showcase-title", project.title));
  info.append(el("p", "showcase-summary", project.summary));

  const builtHead = el("p", "showcase-label", "What I built");
  const list = el("ul", "showcase-built");
  project.built.forEach(item => {
    const li = el("li");
    li.innerHTML = ICONS.check;
    li.append(el("span", "", item));
    list.append(li);
  });
  info.append(builtHead, list);

  const tags = el("div", "showcase-tags");
  project.tags.forEach(tag => tags.append(el("span", "", tag)));
  info.append(tags);

  const actions = el("div", "showcase-actions");
  if (videoId) {
    const watch = el("button", "button button-primary");
    watch.type = "button";
    watch.innerHTML = ICONS.play;
    watch.append("Watch demo");
    watch.addEventListener("click", () => openVideo(videoId, project.title));
    actions.append(watch);
  } else if (project.video) {
    actions.append(actionLink(project.video, "Watch demo", "play", "button-primary"));
  }
  if (project.live) actions.append(actionLink(project.live, "Live site", "live", videoId || project.video ? "button-secondary" : "button-primary"));
  if (project.github) actions.append(actionLink(project.github, "Source code", "github", "button-secondary"));
  info.append(actions);

  row.append(info);

  // 3D tilt of the poster following the cursor
  if (matchMedia("(pointer: fine)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    stage.addEventListener("pointermove", e => {
      const r = stage.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      stage.style.setProperty("--ry", (x * 14).toFixed(2) + "deg");
      stage.style.setProperty("--rx", (y * -12).toFixed(2) + "deg");
      stage.style.setProperty("--sx", ((x + 0.5) * 100).toFixed(1) + "%");
    });
    stage.addEventListener("pointerleave", () => {
      stage.style.setProperty("--ry", "0deg");
      stage.style.setProperty("--rx", "0deg");
    });
  }
  return row;
}

// ── Video lightbox (YouTube, no cookies until played) ─────────
const videoDialog = document.querySelector("#video-dialog");
function openVideo(id, title) {
  if (!videoDialog || typeof videoDialog.showModal !== "function") {
    return window.open("https://youtu.be/" + id, "_blank", "noopener");
  }
  const frame = videoDialog.querySelector(".video-frame");
  videoDialog.querySelector(".video-title").textContent = title + " — demo";
  frame.innerHTML = "";
  const iframe = document.createElement("iframe");
  iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
  iframe.title = title + " demo video";
  iframe.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
  iframe.allowFullscreen = true;
  frame.append(iframe);
  videoDialog.showModal();
}
if (videoDialog) {
  const close = () => videoDialog.close();
  videoDialog.querySelector(".video-close").addEventListener("click", close);
  videoDialog.addEventListener("click", e => { if (e.target === videoDialog) close(); });
  videoDialog.addEventListener("close", () => (videoDialog.querySelector(".video-frame").innerHTML = ""));
}

const projectList = document.querySelector("#project-list");
if (projectList && typeof PROJECTS !== "undefined") {
  PROJECTS.forEach((project, i) => projectList.append(projectShowcase(project, i, PROJECTS.length)));

  // Play each row's entrance animation when it scrolls into view.
  const rows = projectList.querySelectorAll(".showcase");
  if ("IntersectionObserver" in window) {
    const rowObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        rowObserver.unobserve(entry.target);
      }
    }), { threshold: 0.2 });
    rows.forEach(row => rowObserver.observe(row));
  } else {
    rows.forEach(row => row.classList.add("in-view"));
  }
}

// ── Skills (data comes from data/skills.js) ──────────────────
// A scrolling logo strip, then one card per group.

// Drawings for skills that have no logo file
const SKILL_GLYPHS = {
  sql: '<svg viewBox="0 0 24 24" aria-hidden="true" class="glyph" style="color:#0e7490"><ellipse cx="12" cy="5.5" rx="7.5" ry="3"/><path d="M4.5 5.5v13c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3v-13"/><path d="M4.5 12c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3"/></svg>',
  gemini: '<svg viewBox="0 0 24 24" aria-hidden="true" class="glyph filled"><defs><linearGradient id="gem-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4285f4"/><stop offset=".55" stop-color="#9b72cb"/><stop offset="1" stop-color="#d96570"/></linearGradient></defs><path fill="url(#gem-g)" d="M12 1.5c.6 5.6 4.9 9.9 10.5 10.5-5.6.6-9.9 4.9-10.5 10.5C11.4 16.9 7.1 12.6 1.5 12 7.1 11.4 11.4 7.1 12 1.5Z"/></svg>',
  prompt: '<svg viewBox="0 0 24 24" aria-hidden="true" class="glyph" style="color:#7c3aed"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4h0A1.5 1.5 0 0 1 4 14.5v-9Z"/><path d="m8.5 8 2 1.75-2 1.75M12.5 11.5h3"/></svg>',
  responsive: '<svg viewBox="0 0 24 24" aria-hidden="true" class="glyph" style="color:#0891b2"><rect x="2" y="4" width="14" height="10" rx="1.5"/><path d="M6 18h6M9 14v4"/><rect x="17" y="8" width="5.5" height="11" rx="1.2"/><path d="M19.25 16.5h1"/></svg>',
};

function skillIcon(skill) {
  const tile = el("span", "skill-logo");
  if (skill.logo) {
    const img = el("img");
    img.src = `assets/skills/${skill.logo}.svg`;
    img.alt = "";
    img.loading = "lazy";
    img.decoding = "async";
    img.width = img.height = 28;
    tile.append(img);
  } else {
    tile.innerHTML = SKILL_GLYPHS[skill.glyph] || "";
  }
  return tile;
}

const skillMarquee = document.querySelector("#skill-marquee");
const skillBento = document.querySelector("#skill-bento");

if (typeof SKILL_GROUPS !== "undefined") {
  const all = SKILL_GROUPS.flatMap(g => g.skills);

  // Two rows that scroll in opposite directions. Each row's content is
  // doubled so the loop is seamless.
  if (skillMarquee) {
    const half = Math.ceil(all.length / 2);
    [all.slice(0, half), all.slice(half)].forEach((items, rowIndex) => {
      const row = el("div", "marquee-row" + (rowIndex ? " reverse" : ""));
      const track = el("div", "marquee-track");
      [...items, ...items].forEach(skill => {
        const chip = el("span", "marquee-chip" + (skill.core ? " core" : ""));
        chip.append(skillIcon(skill), el("span", "", skill.name));
        track.append(chip);
      });
      row.append(track);
      skillMarquee.append(row);
    });
  }

  if (skillBento) {
    SKILL_GROUPS.forEach((group, i) => {
      const card = el("article", "card skill-group");
      const head = el("div", "skill-head");
      head.append(el("span", "skill-index", String(i + 1).padStart(2, "0")));
      const titles = el("div");
      titles.append(el("h3", "", group.title), el("p", "skill-note", group.note));
      head.append(titles);
      head.append(el("span", "skill-count", `${group.skills.length} skills`));
      card.append(head);

      const list = el("ul", "skill-tiles");
      group.skills.forEach((skill, j) => {
        const li = el("li", "skill-tile" + (skill.core ? " core" : ""));
        li.style.setProperty("--i", j);
        li.append(skillIcon(skill), el("span", "skill-name", skill.name));
        if (skill.core) li.title = "Core stack";
        list.append(li);
      });
      card.append(list);
      skillBento.append(card);
    });

    // Tiles pop in one after another when each card scrolls into view.
    const cards = skillBento.querySelectorAll(".skill-group");
    if ("IntersectionObserver" in window) {
      const tileObserver = new IntersectionObserver(entries => entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("lit");
          tileObserver.unobserve(entry.target);
        }
      }), { threshold: 0.25 });
      cards.forEach(card => tileObserver.observe(card));
    } else {
      cards.forEach(card => card.classList.add("lit"));
    }
  }
}

// ── Journey (experience) — line draws itself while scrolling ──
const journey = document.querySelector("#journey");
if (journey) {
  const fill = journey.querySelector(".journey-fill");
  const items = [...journey.querySelectorAll(".journey-item")];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // The line fills up to the middle of the screen; each node lights
  // up once the line has reached it.
  let ticking = false;
  function drawLine() {
    ticking = false;
    const rect = journey.getBoundingClientRect();
    const reach = innerHeight * 0.55 - rect.top;
    const progress = Math.max(0, Math.min(1, reach / rect.height));
    fill.style.transform = `scaleY(${reduce ? 1 : progress})`;
    items.forEach(item => {
      const node = item.querySelector(".journey-node");
      const nodeY = node.getBoundingClientRect().top + node.offsetHeight / 2 - rect.top;
      item.classList.toggle("passed", reduce || nodeY <= reach);
    });
  }
  const requestDraw = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(drawLine);
    }
  };
  addEventListener("scroll", requestDraw, { passive: true });
  addEventListener("resize", requestDraw);
  drawLine();

  // Cards slide in from their side when they scroll into view.
  if ("IntersectionObserver" in window && !reduce) {
    const cardObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("shown");
        cardObserver.unobserve(entry.target);
      }
    }), { threshold: 0.25 });
    items.forEach(item => cardObserver.observe(item));
  } else {
    items.forEach(item => item.classList.add("shown"));
  }
}

// ── Highlight the nav link of the section on screen ───────────
const navLinks = nav.querySelectorAll("a[href^='#']");
const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id));
    }
  });
}, { rootMargin: "-40% 0px -55% 0px" });

document.querySelectorAll("section[id]").forEach(s => sectionObserver.observe(s));

// ── Fade sections in while scrolling ──────────────────────────
const revealNodes = document.querySelectorAll(".section-head, .about-layout, .skill-group, .contact-layout");

if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  revealNodes.forEach(node => node.setAttribute("data-reveal", ""));
  const revealObserver = new IntersectionObserver(entries =>
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("revealed");
        revealObserver.unobserve(entry.target);
      }
    }), { threshold: .08 }
  );
  revealNodes.forEach(node => revealObserver.observe(node));
}

// ── Contact form (sent by Web3Forms — https://web3forms.com) ──
// The access key is public by design: it only lets this form send
// messages to the inbox it was created for.
const WEB3FORMS_KEY = "7cb50808-d58a-407a-9ac8-b3cd6e53b911";
const form = document.querySelector("#contact-form");
const note = document.querySelector("#form-note");
const sendButton = form.querySelector(".send-button");
const successPanel = document.querySelector("#form-success");
const messageBox = form.querySelector("#message");
const charCount = document.querySelector("#char-count");

function showNote(text, type) {
  note.textContent = text;
  note.className = "form-note " + (type || "");
}

// Live character counter for the message
function updateCount() {
  const n = messageBox.value.length;
  charCount.textContent = `${n} / 5000`;
  charCount.classList.toggle("warn", n > 4500);
}
messageBox.addEventListener("input", updateCount);

// Clear a field's error highlight as soon as the visitor types
form.querySelectorAll("input, textarea").forEach(field =>
  field.addEventListener("input", () => field.closest(".field")?.classList.remove("invalid"))
);

function markInvalid(selector) {
  const field = form.querySelector(selector).closest(".field");
  field.classList.remove("invalid");
  void field.offsetWidth; // restart the shake animation
  field.classList.add("invalid");
  form.querySelector(selector).focus();
}

function showSuccess(email) {
  document.querySelector("#success-email").textContent = email;
  successPanel.hidden = false;
  form.classList.add("sent");
}

document.querySelector("#send-another").addEventListener("click", () => {
  form.classList.remove("sent");
  successPanel.hidden = true;
  showNote("");
  form.querySelector("#name").focus();
});

form.addEventListener("submit", async event => {
  event.preventDefault();

  const name = form.querySelector("#name").value.trim();
  const email = form.querySelector("#email").value.trim();
  const message = messageBox.value.trim();
  const topic = (form.querySelector("[name=topic]:checked") || {}).value || "General";

  // Honeypot: bots fill the hidden "website" field, people never see it.
  if (form.querySelector("[name=website]").value.trim()) {
    form.reset();
    return showSuccess(email);
  }

  if (!name) {
    markInvalid("#name");
    return showNote("Please enter your name.", "error");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    markInvalid("#email");
    return showNote("Please enter a valid email address.", "error");
  }
  if (!message) {
    markInvalid("#message");
    return showNote("Please write a short message.", "error");
  }

  sendButton.disabled = true;
  sendButton.classList.add("sending");
  showNote("");

  try {
    const response = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: WEB3FORMS_KEY,
        subject: `[${topic}] Portfolio message from ${name}`,
        from_name: "Pawan Pokharel — Portfolio",
        topic,
        name,
        email,
        replyto: email,
        message,
      }),
    });
    const result = await response.json();
    if (!response.ok || !result.success) {
      throw new Error("Your message could not be sent right now. Please email me directly instead.");
    }

    form.reset();
    updateCount();
    showSuccess(email);
  } catch (error) {
    showNote(error.message || "Something went wrong. Please email me directly instead.", "error");
  } finally {
    sendButton.disabled = false;
    sendButton.classList.remove("sending");
  }
});

// ── Copy email button ─────────────────────────────────────────
document.querySelectorAll(".copy-email").forEach(button => {
  const label = button.querySelector(".copy-label");
  button.addEventListener("click", async () => {
    const email = button.dataset.email;
    try {
      await navigator.clipboard.writeText(email);
    } catch (e) {
      // Older browsers: select the text in a temporary field
      const temp = Object.assign(document.createElement("textarea"), { value: email });
      document.body.append(temp);
      temp.select();
      document.execCommand("copy");
      temp.remove();
    }
    button.classList.add("copied");
    label.textContent = "Copied!";
    setTimeout(() => {
      button.classList.remove("copied");
      label.textContent = "Copy";
    }, 1800);
  });
});

// ── Live Kathmandu time (Nepal is UTC+5:45) ───────────────────
const localTime = document.querySelector("#local-time");
if (localTime) {
  const fmt = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Kathmandu", hour: "numeric", minute: "2-digit" });
  const tick = () => (localTime.textContent = fmt.format(new Date()));
  tick();
  setInterval(tick, 20000);
}

// ── Footer: back-to-top ring fills with scroll; wordmark spotlight ──
const toTopRing = document.querySelector(".to-top-progress");
if (toTopRing) {
  const length = 2 * Math.PI * 21;
  toTopRing.style.strokeDasharray = length;
  const updateRing = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const progress = max > 0 ? Math.min(scrollY / max, 1) : 0;
    toTopRing.style.strokeDashoffset = length * (1 - progress);
  };
  updateRing();
  addEventListener("scroll", updateRing, { passive: true });
  addEventListener("resize", updateRing);
}

const wordmark = document.querySelector("#footer-wordmark");

// Scale the wordmark so it exactly fills the footer width.
function fitWordmark() {
  if (!wordmark) return;
  const text = wordmark.querySelector(".wordmark-outline");
  wordmark.style.fontSize = "";
  const base = parseFloat(getComputedStyle(wordmark).fontSize);
  const ratio = wordmark.clientWidth / text.scrollWidth;
  wordmark.style.fontSize = Math.min(base * ratio, 170) + "px";
}
if (wordmark) {
  fitWordmark();
  addEventListener("resize", fitWordmark);
  document.fonts?.ready.then(fitWordmark);
}

if (wordmark && matchMedia("(pointer: fine)").matches) {
  wordmark.addEventListener("pointermove", e => {
    const r = wordmark.getBoundingClientRect();
    wordmark.style.setProperty("--wx", `${e.clientX - r.left}px`);
    wordmark.style.setProperty("--wy", `${e.clientY - r.top}px`);
    wordmark.classList.add("lit");
  });
  wordmark.addEventListener("pointerleave", () => wordmark.classList.remove("lit"));
}

