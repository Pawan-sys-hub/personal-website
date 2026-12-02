// ── Year in footer ────────────────────────────────────────────
document.querySelector("#year").textContent = new Date().getFullYear();

// ── Mobile navigation toggle ──────────────────────────────────
const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav-links");

menuButton.addEventListener("click", () => {
  const open = menuButton.getAttribute("aria-expanded") !== "true";
  menuButton.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("open", open);
});

// Close the menu when a link is clicked
nav.querySelectorAll("a").forEach(link =>
  link.addEventListener("click", () => {
    nav.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  })
);

// ── Project cards (data comes from data/projects.js) ──────────

// Small helper: create an element with a class and text
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function linkButton(url, label, style) {
  const a = el("a", "button " + style, label + " ");
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  a.append(el("span", "", "↗"));
  return a;
}

function projectCard(project) {
  const card = el("article", "project-card");

  const img = el("img", "project-card-image");
  img.src = project.image;
  img.alt = `${project.title} — ${project.tagline}`;
  img.loading = "lazy";
  card.append(img);

  const body = el("div", "project-card-body");
  body.append(el("span", "section-kicker", project.tagline.toUpperCase()));
  body.append(el("h3", "", project.title));
  body.append(el("p", "project-summary", project.summary));

  const list = el("ul", "project-built");
  project.built.forEach(item => list.append(el("li", "", item)));
  body.append(list);

  const tags = el("div", "skill-chips");
  project.tags.forEach(tag => tags.append(el("span", "", tag)));
  body.append(tags);

  const actions = el("div", "project-actions");
  if (project.live) actions.append(linkButton(project.live, "LIVE DEMO", "button-primary"));
  if (project.video) actions.append(linkButton(project.video, "WATCH DEMO", project.live ? "button-secondary" : "button-primary"));
  if (project.github) actions.append(linkButton(project.github, "GITHUB", "button-secondary"));
  body.append(actions);

  card.append(body);
  return card;
}

const projectGrid = document.querySelector("#project-grid");
if (projectGrid && typeof PROJECTS !== "undefined") {
  PROJECTS.forEach(project => projectGrid.append(projectCard(project)));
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
const revealNodes = document.querySelectorAll(".section-head, .about-layout, .project-card, .skill-group, .journey-step, .contact-section");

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

// ── Contact form (sent to /api/contact in app.py) ─────────────
const form = document.querySelector("#contact-form");
const note = document.querySelector("#form-note");

function showNote(text, type) {
  note.textContent = text;
  note.className = "form-note " + (type || "");
}

form.addEventListener("submit", async event => {
  event.preventDefault();

  const name = form.querySelector("#name").value.trim();
  const email = form.querySelector("#email").value.trim();
  const message = form.querySelector("#message").value.trim();

  if (!name || !email || !message) {
    return showNote("Please fill in your name, email and message.", "error");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return showNote("Please enter a valid email address.", "error");
  }

  const button = form.querySelector("button[type=submit]");
  button.disabled = true;
  showNote("Sending your message…");

  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      body: new FormData(form),
      headers: { Accept: "application/json" },
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error);

    form.reset();
    showNote(result.message || "Thanks — your message has been sent.", "success");
  } catch (error) {
    showNote(error.message || "Something went wrong. Please email me directly instead.", "error");
  } finally {
    button.disabled = false;
  }
});
