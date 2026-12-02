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

// ── Project cards (data comes from data/projects.js) ──────────

// Small helper: create an element with a class and text
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function linkButton(url, label, style) {
  const a = el("a", "button " + style, label);
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  return a;
}

function projectCard(project) {
  const card = el("article", "card project-card");

  const imageBox = el("div", "project-image");
  const img = el("img");
  img.src = project.image;
  img.alt = `Screenshot of ${project.title}`;
  img.loading = "lazy";
  img.decoding = "async";
  imageBox.append(img);
  card.append(imageBox);

  const body = el("div", "project-body");
  body.append(el("span", "project-tagline", project.tagline));
  body.append(el("h3", "", project.title));
  body.append(el("p", "project-summary", project.summary));

  const list = el("ul", "project-built");
  project.built.forEach(item => list.append(el("li", "", item)));
  body.append(list);

  const tags = el("div", "tags");
  project.tags.forEach(tag => tags.append(el("span", "", tag)));
  body.append(tags);

  const actions = el("div", "project-actions");
  if (project.live) actions.append(linkButton(project.live, "Live Demo", "button-primary"));
  if (project.video) actions.append(linkButton(project.video, "Watch Demo", project.live ? "button-secondary" : "button-primary"));
  if (project.github) actions.append(linkButton(project.github, "GitHub", "button-secondary"));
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
const revealNodes = document.querySelectorAll(".section-head, .about-layout, .project-card, .skill-group, .timeline-item, .contact-layout");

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

function showNote(text, type) {
  note.textContent = text;
  note.className = "form-note " + (type || "");
}

form.addEventListener("submit", async event => {
  event.preventDefault();

  const name = form.querySelector("#name").value.trim();
  const email = form.querySelector("#email").value.trim();
  const message = form.querySelector("#message").value.trim();

  // Honeypot: bots fill the hidden "website" field, people never see it.
  if (form.querySelector("[name=website]").value.trim()) {
    form.reset();
    return showNote("Thanks — your message has been sent.", "success");
  }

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
    const response = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: WEB3FORMS_KEY,
        subject: `Portfolio message from ${name}`,
        from_name: "Pawan Pokharel — Portfolio",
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
    showNote(result.message || "Thanks — your message has been sent.", "success");
  } catch (error) {
    showNote(error.message || "Something went wrong. Please email me directly instead.", "error");
  } finally {
    button.disabled = false;
  }
});
