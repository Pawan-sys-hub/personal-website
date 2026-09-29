// ─────────────────────────────────────────────────────────────
// siteSettings — edit this object to configure all personal links
// and project URLs. Leave any unknown URL as an empty string "".
// ─────────────────────────────────────────────────────────────
const siteSettings = {
  social: {
    github: "",   // e.g. "https://github.com/pawanpokharel"
    linkedin: "",   // e.g. "https://linkedin.com/in/pawanpokharel"
    email: "",   // e.g. "pawanpokharel523@gmail.com"
  },
  projects: {
    nagaric: {
      source: "https://github.com/Pawan-sys-hub/Community-Issue-tracker-.git",   // GitHub repository URL
      demo: "https://youtu.be/l0J9IMWnrLk",   // Live demo URL (optional)
    },
    moda: {
      source: "https://github.com/Pawan-sys-hub/Moda-Shop.git",   // GitHub repository URL
      demo: "https://youtu.be/cHeJZ9gPgvw",   // Live demo URL (optional)
    },
    "INDOOR PLANT": {
      source: "https://github.com/Pawan-sys-hub/INDOORPLANT.git",   // GitHub repository URL
      demo: "https://youtu.be/DafRq_cHyfA",   // Live demo URL (optional)
    }
  },
};

// ── Year ──────────────────────────────────────────────────────
document.querySelector("#year").textContent = new Date().getFullYear();

// ── Mobile navigation toggle ──────────────────────────────────
const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav-links");

menuButton.addEventListener("click", () => {
  const open = menuButton.getAttribute("aria-expanded") !== "true";
  menuButton.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("open", open);
});

// Close drawer when a nav link is clicked
nav.querySelectorAll("a").forEach(link =>
  link.addEventListener("click", () => {
    nav.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  })
);

// ── Active nav link on scroll ─────────────────────────────────
const sections = document.querySelectorAll("section[id]");
const navLinks = nav.querySelectorAll("a[href^='#']");

const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id));
    }
  });
}, { rootMargin: "-40% 0px -55% 0px" });

sections.forEach(s => sectionObserver.observe(s));

// ── Social / email / project links from siteSettings ─────────
document.querySelectorAll("[data-social]").forEach(link => {
  const url = siteSettings.social[link.dataset.social];
  if (url) {
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  } else {
    link.hidden = true;
  }
});

document.querySelectorAll("[data-email]").forEach(link => {
  if (siteSettings.social.email) {
    link.href = `mailto:${siteSettings.social.email}`;
    link.textContent = siteSettings.social.email;
  } else if (link.closest(".hero-social")) {
    link.hidden = true;
  }
});

document.querySelectorAll("[data-project-link]").forEach(link => {
  const url = siteSettings.projects[link.dataset.projectLink]?.source;
  if (url) {
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  } else {
    link.hidden = true;
  }
});

document.querySelectorAll("[data-demo-link]").forEach(link => {
  const url = siteSettings.projects[link.dataset.demoLink]?.demo;
  if (url) {
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  } else {
    link.hidden = true;
  }
});

// ── Portrait photo preview (local, no upload) ─────────────────
const photoInput = document.querySelector("#photo-input");
const portrait = document.querySelector("#portrait-image");

photoInput.addEventListener("change", () => {
  const file = photoInput.files?.[0];
  if (!file || !file.type.startsWith("image/")) return;
  const oldUrl = portrait.dataset.previewUrl;
  if (oldUrl) URL.revokeObjectURL(oldUrl);
  const url = URL.createObjectURL(file);
  portrait.dataset.previewUrl = url;
  portrait.hidden = false;
  portrait.src = url;
});

portrait.addEventListener("error", () => { portrait.hidden = true; });
portrait.addEventListener("load", () => { portrait.hidden = false; });

// ── Project screenshot placeholders ───────────────────────────
// When a project screenshot image fails to load, hide the <img>
// so the styled placeholder beneath it becomes visible.
document.querySelectorAll(".project-screenshot").forEach(img => {
  const visual = img.closest(".project-visual");
  const placeholder = visual?.querySelector(".project-screenshot-placeholder");
  img.addEventListener("error", () => {
    img.hidden = true;
  });
  img.addEventListener("load", () => {
    img.hidden = false;
    if (placeholder) placeholder.hidden = true;
  });
  // Handle images that are already broken at parse-time (empty src or 404)
  if (img.complete && img.naturalWidth === 0) img.hidden = true;
});

// ── Scroll-reveal ─────────────────────────────────────────────
const revealNodes = document.querySelectorAll(".section, .dashboard, .project-feature, .journey-step");

if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  revealNodes.forEach(el => el.setAttribute("data-reveal", ""));
  const observer = new IntersectionObserver(entries =>
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("revealed");
        observer.unobserve(entry.target);
      }
    }), { threshold: .08 }
  );
  revealNodes.forEach(el => observer.observe(el));
}

// ── Contact form ──────────────────────────────────────────────
const form = document.querySelector("#contact-form");
const note = document.querySelector("#form-note");

form.addEventListener("submit", async event => {
  event.preventDefault();

  const nameVal = form.querySelector("#name").value.trim();
  const emailVal = form.querySelector("#email").value.trim();
  const msgVal = form.querySelector("#message").value.trim();

  if (!nameVal || !emailVal || !msgVal) {
    note.textContent = "Please fill in your name, email, and message.";
    note.className = "form-note error";
    return;
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(emailVal)) {
    note.textContent = "Please enter a valid email address.";
    note.className = "form-note error";
    return;
  }

  const button = form.querySelector("button[type=submit]");
  const btnText = button.querySelector("span") ?? button.firstChild;

  button.disabled = true;
  button.textContent = "";
  button.append("SENDING… ", Object.assign(document.createElement("span"), { textContent: "…" }));
  note.textContent = "Sending your message…";
  note.className = "form-note";

  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      body: new FormData(form),
      headers: { Accept: "application/json" },
    });

    const result = await response.json();

    if (!response.ok) throw new Error(result.error || "Message could not be sent. Please try again later.");

    form.reset();
    note.textContent = result.message || "Thanks — your message has been sent.";
    note.className = "form-note success";

  } catch (error) {
    note.textContent = error.message || "Something went wrong. Please try again later.";
    note.className = "form-note error";

  } finally {
    button.disabled = false;
    button.textContent = "";
    button.append("SEND MESSAGE ", Object.assign(document.createElement("span"), { textContent: "↗" }));
  }
});
