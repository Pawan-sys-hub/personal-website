// ═══════════════════════════════════════════════════════════
//  FX — intro loader, neural-network hero background and
//  site-wide motion. Everything here is decoration: the page
//  works fine without it, and it all switches off when the
//  visitor's system asks for reduced motion.
// ═══════════════════════════════════════════════════════════
(() => {
  const root = document.documentElement;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(pointer: fine)").matches;

  // Reads the current accent colour so effects follow light/dark mode.
  const css = name => getComputedStyle(root).getPropertyValue(name).trim();
  const isLight = () => root.dataset.theme === "light";

  function hexToRgb(hex) {
    const h = hex.replace("#", "");
    const n = parseInt(h.length === 3 ? h.replace(/./g, c => c + c) : h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  // ─────────────────────────────────────────────────────────
  // 1. INTRO LOADER (about 3 seconds)
  // ─────────────────────────────────────────────────────────
  const loader = document.getElementById("preloader");
  const INTRO_MS = 3000;

  function finishIntro() {
    root.classList.remove("is-loading");
    root.classList.add("ready");
    if (loader) {
      loader.classList.add("done");
      setTimeout(() => loader.remove(), 900);
    }
    startHeroDecode();
    document.dispatchEvent(new Event("intro:done"));
  }

  function runIntro() {
    if (!loader || reduceMotion) return finishIntro();

    const pct = loader.querySelector(".pl-percent");
    const bar = loader.querySelector(".pl-bar i");
    const lines = [...loader.querySelectorAll(".pl-log li")];
    const canvas = loader.querySelector(".pl-canvas");
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(devicePixelRatio || 1, 2);
    let w, h;

    function size() {
      w = canvas.width = innerWidth * dpr;
      h = canvas.height = innerHeight * dpr;
    }
    size();
    addEventListener("resize", size);

    // Particles stream from the edges into the core, like data being absorbed.
    const [r, g, b] = hexToRgb(css("--accent") || "#22d3ee");
    const particles = Array.from({ length: 140 }, () => spawn());
    function spawn() {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.max(innerWidth, innerHeight) * (0.55 + Math.random() * 0.4);
      return { angle, dist, speed: 2 + Math.random() * 5, size: 0.6 + Math.random() * 1.8, violet: Math.random() < 0.3 };
    }

    const start = performance.now();
    let raf;
    function frame(now) {
      const t = Math.min((now - start) / INTRO_MS, 1);
      const eased = 1 - Math.pow(1 - t, 3);

      pct.textContent = String(Math.round(eased * 100)).padStart(3, "0");
      bar.style.transform = `scaleX(${eased})`;
      lines.forEach((li, i) => li.classList.toggle("on", t > (i + 0.4) / (lines.length + 0.6)));

      ctx.clearRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2 - 40 * dpr;
      particles.forEach((p, i) => {
        p.dist -= p.speed * (1 + eased * 3);
        if (p.dist < 30) particles[i] = spawn();
        const x = cx + Math.cos(p.angle) * p.dist * dpr;
        const y = cy + Math.sin(p.angle) * p.dist * dpr;
        const tail = 14 * p.speed * dpr;
        const color = p.violet ? "167,139,250" : `${r},${g},${b}`;
        const grad = ctx.createLinearGradient(x, y, x + Math.cos(p.angle) * tail, y + Math.sin(p.angle) * tail);
        grad.addColorStop(0, `rgba(${color},.9)`);
        grad.addColorStop(1, `rgba(${color},0)`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = p.size * dpr;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(p.angle) * tail, y + Math.sin(p.angle) * tail);
        ctx.stroke();
      });

      if (t < 1) raf = requestAnimationFrame(frame);
      else {
        loader.classList.add("flash");
        setTimeout(() => {
          cancelAnimationFrame(raf);
          removeEventListener("resize", size);
          finishIntro();
        }, 260);
      }
    }
    raf = requestAnimationFrame(frame);
  }

  // ─────────────────────────────────────────────────────────
  // 2. TEXT "DECODE" EFFECT (letters resolve from random glyphs)
  // ─────────────────────────────────────────────────────────
  const GLYPHS = "01<>/{}[]#$%&*+=?ABCDEFXYZ";
  function decode(el, duration = 900) {
    if (reduceMotion || el.dataset.decoded) return;
    el.dataset.decoded = "1";
    const finalText = el.textContent;
    el.setAttribute("aria-label", finalText);
    const start = performance.now();
    (function step(now) {
      const t = Math.min((now - start) / duration, 1);
      const solved = Math.floor(t * finalText.length);
      let out = finalText.slice(0, solved);
      for (let i = solved; i < finalText.length; i++) {
        out += finalText[i] === " " ? " " : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      el.textContent = out;
      if (t < 1) requestAnimationFrame(step);
      else el.textContent = finalText;
    })(start);
  }

  function startHeroDecode() {
    const title = document.querySelector(".hero-title");
    if (title) setTimeout(() => decode(title, 1100), 450);
  }

  // Section labels ("01 · About") decode when they scroll into view.
  if ("IntersectionObserver" in window && !reduceMotion) {
    const kickerObserver = new IntersectionObserver(entries =>
      entries.forEach(e => {
        if (e.isIntersecting) {
          decode(e.target, 700);
          kickerObserver.unobserve(e.target);
        }
      }), { threshold: 0.6 });
    document.querySelectorAll(".kicker").forEach(k => kickerObserver.observe(k));
  }

  // ─────────────────────────────────────────────────────────
  // 3. HERO BACKGROUND — a living neural network
  //    Nodes drift, link up when close, and fire signal pulses
  //    along the links. The mouse acts as an extra node.
  // ─────────────────────────────────────────────────────────
  function neuralNetwork() {
    const hero = document.querySelector(".hero");
    const canvas = document.querySelector(".hero-canvas");
    if (!hero || !canvas || reduceMotion) return;

    const ctx = canvas.getContext("2d");
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const LINK = 150;
    let w, h, nodes = [], pulses = [], running = false, raf;
    const mouse = { x: -9999, y: -9999, active: false };
    let accent = [34, 211, 238];
    const violet = [167, 139, 250];

    function refreshColors() {
      accent = hexToRgb(css("--accent") || "#22d3ee");
    }

    function build() {
      const rect = hero.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.max(34, Math.min(110, Math.round((w * h) / 13000)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: 1 + Math.random() * 1.8,
        flash: 0,
        violet: Math.random() < 0.22,
      }));
      pulses = [];
    }

    function neighbours(i) {
      const a = nodes[i], list = [];
      for (let j = 0; j < nodes.length; j++) {
        if (j === i) continue;
        const dx = a.x - nodes[j].x, dy = a.y - nodes[j].y;
        if (dx * dx + dy * dy < LINK * LINK) list.push(j);
      }
      return list;
    }

    function firePulse(from, hops) {
      const options = neighbours(from);
      if (!options.length) return;
      const to = options[(Math.random() * options.length) | 0];
      pulses.push({ from, to, t: 0, speed: 0.012 + Math.random() * 0.018, hops, violet: Math.random() < 0.35 });
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      const light = isLight();
      const lineAlpha = light ? 0.22 : 0.24;
      const [ar, ag, ab] = accent;

      // move nodes; gently pull them towards the cursor
      for (const n of nodes) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;
        if (mouse.active) {
          const dx = mouse.x - n.x, dy = mouse.y - n.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 200 * 200 && d2 > 400) {
            n.x += dx * 0.0025;
            n.y += dy * 0.0025;
          }
        }
        n.flash *= 0.94;
      }

      // links between nearby nodes
      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < LINK * LINK) {
            const alpha = (1 - Math.sqrt(d2) / LINK) * lineAlpha;
            ctx.strokeStyle = `rgba(${ar},${ag},${ab},${alpha})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
        // links to the cursor
        if (mouse.active) {
          const dx = a.x - mouse.x, dy = a.y - mouse.y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 190) {
            ctx.strokeStyle = `rgba(${ar},${ag},${ab},${(1 - d / 190) * (light ? 0.5 : 0.45)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
          }
        }
      }

      // signal pulses travelling along links
      if (Math.random() < 0.09 && pulses.length < 26) firePulse((Math.random() * nodes.length) | 0, 2 + ((Math.random() * 4) | 0));
      pulses = pulses.filter(p => {
        p.t += p.speed;
        const a = nodes[p.from], b = nodes[p.to];
        if (p.t >= 1) {
          b.flash = 1;
          if (p.hops > 0) firePulse(p.to, p.hops - 1);
          return false;
        }
        const x = a.x + (b.x - a.x) * p.t;
        const y = a.y + (b.y - a.y) * p.t;
        const [pr, pg, pb] = p.violet ? violet : accent;
        // bright trail
        const tx = a.x + (b.x - a.x) * Math.max(0, p.t - 0.25);
        const ty = a.y + (b.y - a.y) * Math.max(0, p.t - 0.25);
        const grad = ctx.createLinearGradient(tx, ty, x, y);
        grad.addColorStop(0, `rgba(${pr},${pg},${pb},0)`);
        grad.addColorStop(1, `rgba(${pr},${pg},${pb},.9)`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.fillStyle = `rgba(${pr},${pg},${pb},1)`;
        ctx.shadowColor = `rgba(${pr},${pg},${pb},.9)`;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        return true;
      });

      // nodes (they glow when a pulse arrives)
      for (const n of nodes) {
        const [nr, ng, nb] = n.violet ? violet : accent;
        const base = light ? 0.55 : 0.6;
        ctx.fillStyle = `rgba(${nr},${ng},${nb},${base + n.flash * 0.4})`;
        if (n.flash > 0.05) {
          ctx.shadowColor = `rgba(${nr},${ng},${nb},${n.flash})`;
          ctx.shadowBlur = 18 * n.flash;
        }
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r + n.flash * 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      if (mouse.active) {
        ctx.fillStyle = `rgba(${ar},${ag},${ab},.9)`;
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      raf = requestAnimationFrame(draw);
    }

    function start() {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(draw);
    }
    function stop() {
      running = false;
      cancelAnimationFrame(raf);
    }

    refreshColors();
    build();

    let resizeTimer;
    addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(build, 200);
    });

    hero.addEventListener("pointermove", e => {
      const rect = hero.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = true;
    });
    hero.addEventListener("pointerleave", () => (mouse.active = false));

    // Only animate while the hero is on screen and the tab is visible.
    new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop())).observe(hero);
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));

    // Re-read colours when the theme toggle is clicked.
    new MutationObserver(refreshColors).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  }

  // ─────────────────────────────────────────────────────────
  // 4. SITE-WIDE INTERACTIONS
  // ─────────────────────────────────────────────────────────

  // Scroll progress bar at the very top.
  const progress = document.querySelector(".scroll-progress");
  if (progress) {
    const update = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    };
    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
  }

  // Soft glow that follows the cursor (desktop only).
  const cursorGlow = document.querySelector(".cursor-glow");
  if (cursorGlow && finePointer && !reduceMotion) {
    let tx = innerWidth / 2, ty = innerHeight / 2, cx = tx, cy = ty;
    addEventListener("pointermove", e => {
      tx = e.clientX;
      ty = e.clientY;
      cursorGlow.classList.add("on");
    }, { passive: true });
    document.addEventListener("pointerleave", () => cursorGlow.classList.remove("on"));
    (function follow() {
      cx += (tx - cx) * 0.12;
      cy += (ty - cy) * 0.12;
      cursorGlow.style.transform = `translate(${cx}px, ${cy}px)`;
      requestAnimationFrame(follow);
    })();
  } else if (cursorGlow) {
    cursorGlow.remove();
  }

  // Cards: spotlight follows the cursor, project cards tilt in 3D.
  // (Project cards are created by script.js, which runs before this file.)
  if (finePointer && !reduceMotion) {
    document.querySelectorAll(".card, .project-card").forEach(card => {
      const tilt = card.classList.contains("project-card");
      card.classList.add("fx-spot");
      card.addEventListener("pointermove", e => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left, y = e.clientY - rect.top;
        card.style.setProperty("--mx", x + "px");
        card.style.setProperty("--my", y + "px");
        if (tilt) {
          const rx = ((y / rect.height) - 0.5) * -6;
          const ry = ((x / rect.width) - 0.5) * 6;
          card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-6px)`;
        }
      });
      card.addEventListener("pointerleave", () => {
        if (tilt) card.style.transform = "";
      });
    });

    // Buttons lean slightly towards the cursor ("magnetic").
    document.querySelectorAll(".button, .social-row a").forEach(btn => {
      btn.addEventListener("pointermove", e => {
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.18;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.25;
        btn.style.transform = `translate(${x}px, ${y}px)`;
      });
      btn.addEventListener("pointerleave", () => (btn.style.transform = ""));
    });
  }

  // Stagger the scroll-reveal of items that sit side by side in a grid.
  document.querySelectorAll(".project-card, .skill-group, .timeline-item").forEach(el => {
    const index = [...el.parentElement.children].indexOf(el);
    el.style.setProperty("--reveal-delay", `${Math.min(index, 5) * 90}ms`);
  });

  // Once an element has faded in, drop the reveal styles so its own
  // hover transitions run without the stagger delay.
  document.addEventListener("transitionend", e => {
    const el = e.target;
    if (e.propertyName === "opacity" && el.classList && el.classList.contains("revealed")) {
      el.removeAttribute("data-reveal");
      el.classList.remove("revealed");
    }
  });

  // ─────────────────────────────────────────────────────────
  // GO
  // ─────────────────────────────────────────────────────────
  neuralNetwork();
  runIntro();
})();
