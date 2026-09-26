// Keep personal links and project details in one place. Replace only with verified URLs/details.
const siteSettings = {
  social: { github: "", linkedin: "", email: "" },
  projects: { nayagri: { source: "", demo: "" } }
};

document.querySelector("#year").textContent = new Date().getFullYear();
const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav-links");
menuButton.addEventListener("click", () => {
  const open = menuButton.getAttribute("aria-expanded") !== "true";
  menuButton.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("open", open);
});
nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  nav.classList.remove("open"); menuButton.setAttribute("aria-expanded", "false");
}));

document.querySelectorAll("[data-social]").forEach(link => {
  const value = siteSettings.social[link.dataset.social];
  if (value) { link.href = value; link.target = "_blank"; link.rel = "noopener noreferrer"; }
  else link.hidden = true;
});
document.querySelectorAll("[data-email]").forEach(link => {
  if (siteSettings.social.email) { link.href = `mailto:${siteSettings.social.email}`; link.textContent = siteSettings.social.email; }
  else if (link.closest(".hero-social")) link.hidden = true;
});
document.querySelectorAll("[data-project-link]").forEach(link => {
  const value = siteSettings.projects[link.dataset.projectLink]?.source;
  if (value) { link.href = value; link.target = "_blank"; link.rel = "noopener noreferrer"; }
  else link.hidden = true;
});
document.querySelectorAll("[data-demo-link]").forEach(link => {
  const value = siteSettings.projects[link.dataset.demoLink]?.demo;
  if (value) { link.href = value; link.target = "_blank"; link.rel = "noopener noreferrer"; }
  else link.hidden = true;
});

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

const revealNodes = document.querySelectorAll(".section, .dashboard, .project-feature, .journey-step");
if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  revealNodes.forEach(el => el.setAttribute("data-reveal", ""));
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add("revealed"); observer.unobserve(entry.target); }
  }), { threshold: .08 });
  revealNodes.forEach(el => observer.observe(el));
}

const form = document.querySelector("#contact-form");
const note = document.querySelector("#form-note");
form.addEventListener("submit", async event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const button = form.querySelector("button[type=submit]");
  button.disabled = true;
  button.firstChild.textContent = "SENDING… ";
  note.textContent = "Sending your message…";
  note.className = "form-note";
  try {
    const response = await fetch("/api/contact", { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Message could not be sent. Please try again later.");
    form.reset();
    note.textContent = result.message || "Thanks — your message has been sent.";
    note.classList.add("success");
  } catch (error) {
    note.textContent = error.message || "Something went wrong. Please try again later.";
    note.classList.add("error");
  } finally {
    button.disabled = false;
    button.firstChild.textContent = "SEND MESSAGE ";
  }
});
