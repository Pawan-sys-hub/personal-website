// ─────────────────────────────────────────────────────────────
// ABOUT SECTION — 3D "Full-stack → AI" model (built with Three.js)
//
// What you see:
//   • 3 glowing hexagon layers: Database, Backend, Frontend
//   • Light particles flowing up through the layers…
//   • …into a rotating AI core (wireframe "neural" shape + orbit rings)
//
// Performance:
//   • Three.js is downloaded only when the About section is near
//     the screen, so the first page load stays fast.
//   • The animation pauses when it is off screen or the tab is hidden.
//   • "Reduce motion" users get a still image.
//   • No WebGL? The simple CSS fallback stays visible.
// ─────────────────────────────────────────────────────────────

const THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js";
const box = document.querySelector("#about-3d");

if (box) {
  const watcher = new IntersectionObserver(entries => {
    if (entries.some(e => e.isIntersecting)) {
      watcher.disconnect();
      import(THREE_URL).then(init).catch(() => { /* offline or blocked: keep fallback */ });
    }
  }, { rootMargin: "300px" });
  watcher.observe(box);
}

function init(THREE) {
  // ── Renderer (stop here if the device has no WebGL) ──────────
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  } catch (e) {
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  box.append(renderer.domElement);
  box.classList.add("is-3d");

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ── Colors come from the site's CSS variables ────────────────
  const cssVar = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const isLight = () => document.documentElement.dataset.theme === "light";

  const accentMaterials = [];   // everything drawn in the accent color
  const glowMaterials = [];     // additive "light" in dark mode, normal in light mode

  // Soft round dot, used for particles and node points
  const dotTexture = makeTexture(64, ctx => {
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.35, "rgba(255,255,255,.8)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  });

  // ── Lights ───────────────────────────────────────────────────
  scene.add(new THREE.AmbientLight(0xffffff, 0.7));
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
  keyLight.position.set(3, 6, 5);
  scene.add(keyLight);
  const coreLight = new THREE.PointLight(0x22d3ee, 8, 7);
  scene.add(coreLight);

  // model = tilts with the mouse   |   stack = spins slowly
  const model = new THREE.Group();
  const stack = new THREE.Group();
  model.add(stack);
  scene.add(model);
  model.position.x = -0.85;

  // ── Hexagon layers ───────────────────────────────────────────
  const plateMaterial = new THREE.MeshStandardMaterial({
    transparent: true, opacity: 0.6, metalness: 0.45, roughness: 0.3,
  });
  const edgeMaterial = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.95 });
  const detailMaterial = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.4 });
  accentMaterials.push(edgeMaterial, detailMaterial);

  const nodeMaterial = new THREE.PointsMaterial({
    size: 0.11, map: dotTexture, transparent: true, depthWrite: false,
  });
  accentMaterials.push(nodeMaterial);
  glowMaterials.push(nodeMaterial);

  function hexOutline(radius, y) {
    const points = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      points.push(Math.sin(a) * radius, y, Math.cos(a) * radius);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
    return geo;
  }

  function hexPlate(radius, height) {
    const geo = new THREE.CylinderGeometry(radius, radius, height, 6);
    const plate = new THREE.Mesh(geo, plateMaterial);
    plate.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMaterial));
    // inner hexagon "circuit" on the top face + glowing nodes at its corners
    const inner = hexOutline(radius * 0.66, height / 2 + 0.003);
    plate.add(new THREE.LineLoop(inner, detailMaterial));
    plate.add(new THREE.Points(inner, nodeMaterial));
    // short traces from the inner hexagon to the outer edge
    const traces = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      traces.push(
        Math.sin(a) * radius * 0.66, height / 2 + 0.003, Math.cos(a) * radius * 0.66,
        Math.sin(a) * radius * 0.92, height / 2 + 0.003, Math.cos(a) * radius * 0.92,
      );
    }
    const traceGeo = new THREE.BufferGeometry();
    traceGeo.setAttribute("position", new THREE.Float32BufferAttribute(traces, 3));
    plate.add(new THREE.LineSegments(traceGeo, detailMaterial));
    return plate;
  }

  const layers = [
    { y: -1.35, radius: 1.75, label: "Database · MySQL", slices: 3 },
    { y: -0.6, radius: 1.55, label: "Backend · Laravel", slices: 1 },
    { y: 0.12, radius: 1.35, label: "Frontend · JS", slices: 1 },
  ];

  layers.forEach(layer => {
    layer.group = new THREE.Group();
    layer.group.position.y = layer.y;
    // the database layer is 3 thin slices, like a classic database icon
    for (let s = 0; s < layer.slices; s++) {
      const plate = hexPlate(layer.radius, layer.slices > 1 ? 0.07 : 0.16);
      plate.position.y = (s - (layer.slices - 1) / 2) * 0.12;
      layer.group.add(plate);
    }
    stack.add(layer.group);
  });

  // ── AI core ──────────────────────────────────────────────────
  const core = new THREE.Group();
  core.position.y = 1.4;
  model.add(core);
  coreLight.position.copy(core.position);

  const brainGeo = new THREE.IcosahedronGeometry(0.58, 1);
  const wireMaterial = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.85 });
  accentMaterials.push(wireMaterial);
  const brain = new THREE.Group();
  brain.add(new THREE.LineSegments(new THREE.WireframeGeometry(brainGeo), wireMaterial));
  brain.add(new THREE.Points(brainGeo, nodeMaterial));
  core.add(brain);

  const heartMaterial = new THREE.MeshStandardMaterial({ roughness: 0.2, metalness: 0.1, emissiveIntensity: 1.6 });
  const heart = new THREE.Mesh(new THREE.IcosahedronGeometry(0.26, 3), heartMaterial);
  core.add(heart);

  const glowTexture = makeTexture(128, ctx => {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,.9)");
    g.addColorStop(0.4, "rgba(255,255,255,.25)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  });
  const glowMaterial = new THREE.SpriteMaterial({ map: glowTexture, transparent: true, depthWrite: false });
  accentMaterials.push(glowMaterial);
  glowMaterials.push(glowMaterial);
  const glow = new THREE.Sprite(glowMaterial);
  glow.scale.set(2.6, 2.6, 1);
  core.add(glow);

  // two tilted orbit rings, each with a small "satellite"
  const ringMaterial = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.55 });
  const satelliteMaterial = new THREE.MeshBasicMaterial();
  accentMaterials.push(ringMaterial, satelliteMaterial);
  const rings = [[1.25, 0.4], [-0.9, 1.1]].map(([tiltX, tiltZ], i) => {
    const pivot = new THREE.Group();
    pivot.rotation.set(tiltX, 0, tiltZ);
    const radius = 0.92 + i * 0.14;
    pivot.add(new THREE.Mesh(new THREE.TorusGeometry(radius, 0.007, 8, 120), ringMaterial));
    const satellite = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 16), satelliteMaterial);
    satellite.position.x = radius;
    pivot.add(satellite);
    core.add(pivot);
    return pivot;
  });

  // ── Data particles: rise through the layers into the core ────
  const PARTICLES = 96;
  const COLUMNS = 6;
  const particleData = Array.from({ length: PARTICLES }, (_, i) => ({
    column: i % COLUMNS,
    t: Math.random(),
    speed: 0.1 + Math.random() * 0.09,
    wobble: Math.random() * Math.PI * 2,
  }));
  const particlePositions = new Float32Array(PARTICLES * 3);
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
  const particleMaterial = new THREE.PointsMaterial({
    size: 0.085, map: dotTexture, transparent: true, depthWrite: false,
  });
  accentMaterials.push(particleMaterial);
  glowMaterials.push(particleMaterial);
  stack.add(new THREE.Points(particleGeo, particleMaterial));

  function updateParticles(dt, time) {
    const bottom = -1.55;
    const top = core.position.y;
    particleData.forEach((p, i) => {
      p.t = (p.t + p.speed * dt) % 1;
      // straight up through the layers, then curve inwards into the core
      const bend = Math.max(0, (p.t - 0.55) / 0.45);
      const r = 1.05 * (1 - bend * bend * (3 - 2 * bend));
      const angle = ((p.column + 0.5) / COLUMNS) * Math.PI * 2 + Math.sin(time + p.wobble) * 0.04;
      particlePositions[i * 3] = Math.sin(angle) * r;
      particlePositions[i * 3 + 1] = bottom + p.t * (top - bottom);
      particlePositions[i * 3 + 2] = Math.cos(angle) * r;
    });
    particleGeo.attributes.position.needsUpdate = true;
  }

  // ── Labels (stay readable: they tilt but don't spin) ─────────
  const labelItems = [
    ...layers.map(l => ({ text: l.label, y: l.y, x: l.radius + 0.25 })),
    { text: "AI · Google Gemini", y: core.position.y, x: 1.2, highlight: true },
  ];
  const leaderMaterial = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.5 });
  accentMaterials.push(leaderMaterial);

  labelItems.forEach(item => {
    const canvas = document.createElement("canvas");
    canvas.width = 640;
    canvas.height = 80;
    item.canvas = canvas;
    item.texture = new THREE.CanvasTexture(canvas);
    item.texture.colorSpace = THREE.SRGBColorSpace;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: item.texture, transparent: true, depthWrite: false }));
    sprite.center.set(0, 0.5);
    sprite.scale.set(2.8, 0.35, 1);
    sprite.position.set(item.x + 0.22, item.y, 0);
    model.add(sprite);
    // small leader line from the model to the label
    const leader = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(item.x - 0.2, item.y, 0), new THREE.Vector3(item.x + 0.15, item.y, 0),
    ]);
    model.add(new THREE.Line(leader, leaderMaterial));
  });

  function drawLabels() {
    const textColor = cssVar("--heading") || "#f8fafc";
    const accentColor = cssVar("--accent") || "#22d3ee";
    labelItems.forEach(item => {
      const ctx = item.canvas.getContext("2d");
      ctx.clearRect(0, 0, 640, 80);
      ctx.font = `${item.highlight ? 700 : 600} 42px "JetBrains Mono", ui-monospace, monospace`;
      ctx.textBaseline = "middle";
      ctx.fillStyle = item.highlight ? accentColor : textColor;
      ctx.fillText(item.text, 6, 42);
      item.texture.needsUpdate = true;
    });
  }

  // ── Apply theme colors (runs again when the theme changes) ───
  function applyTheme() {
    const light = isLight();
    const accent = new THREE.Color(cssVar("--accent") || "#22d3ee");
    accentMaterials.forEach(m => m.color.copy(accent));
    coreLight.color.copy(accent);
    coreLight.intensity = light ? 3 : 8;
    heartMaterial.color.copy(accent);
    heartMaterial.emissive.copy(accent);
    heartMaterial.emissiveIntensity = light ? 0.5 : 1.6;
    plateMaterial.color.set(light ? "#e3f6fa" : "#0e2738");
    plateMaterial.opacity = light ? 0.85 : 0.6;
    plateMaterial.metalness = light ? 0.05 : 0.45;
    plateMaterial.roughness = light ? 0.5 : 0.3;
    glowMaterials.forEach(m => {
      m.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
      m.needsUpdate = true;
    });
    glowMaterial.opacity = light ? 0.35 : 1;
    drawLabels();
    render();
  }
  new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  document.fonts?.ready.then(drawLabels);

  // ── Size: fit the whole model in any box shape ───────────────
  function resize() {
    const { width, height } = box.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
    const needForWidth = 6.3 / (2 * Math.tan(halfFov) * camera.aspect);
    const needForHeight = 4.0 / (2 * Math.tan(halfFov));
    const distance = Math.max(needForWidth, needForHeight);
    camera.position.set(0, distance * 0.24, distance);
    camera.lookAt(0, 0.05, 0);
    camera.updateProjectionMatrix();
    render();
  }
  new ResizeObserver(resize).observe(box);

  // ── Mouse tilt ───────────────────────────────────────────────
  const pointer = { x: 0, y: 0 };
  box.addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse") return;
    const b = box.getBoundingClientRect();
    pointer.x = (e.clientX - b.left) / b.width - 0.5;
    pointer.y = (e.clientY - b.top) / b.height - 0.5;
  });
  box.addEventListener("pointerleave", () => { pointer.x = 0; pointer.y = 0; });

  // ── Animation loop ───────────────────────────────────────────
  const clock = new THREE.Clock();
  let time = 0;

  function animate() {
    const dt = Math.min(clock.getDelta(), 0.05);
    time += dt;

    stack.rotation.y += dt * 0.3;
    layers.forEach((layer, i) => {
      layer.group.position.y = layer.y + Math.sin(time * 1.1 + i * 0.9) * 0.035;
    });

    brain.rotation.y -= dt * 0.5;
    brain.rotation.x += dt * 0.18;
    heart.scale.setScalar(1 + Math.sin(time * 2.4) * 0.08);
    core.position.y = 1.4 + Math.sin(time * 0.9) * 0.05;
    rings[0].rotation.y += dt * 0.9;
    rings[1].rotation.y -= dt * 0.7;

    updateParticles(dt, time);

    // ease towards the mouse position
    model.rotation.y += (pointer.x * 0.6 - model.rotation.y) * 0.06;
    model.rotation.x += (pointer.y * 0.35 - model.rotation.x) * 0.06;

    render();
  }

  function render() {
    renderer.render(scene, camera);
  }

  // Only animate while visible on screen and the tab is open
  let onScreen = false;
  function updateLoop() {
    const run = onScreen && !document.hidden && !reduceMotion;
    if (run) clock.getDelta();
    renderer.setAnimationLoop(run ? animate : null);
  }
  new IntersectionObserver(entries => {
    onScreen = entries[0].isIntersecting;
    updateLoop();
  }).observe(box);
  document.addEventListener("visibilitychange", updateLoop);

  // first frame (also the still image for "reduce motion")
  updateParticles(0, 0);
  applyTheme();
  resize();

  // Draw on a small canvas and turn it into a texture
  function makeTexture(size, draw) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    draw(canvas.getContext("2d"));
    return new THREE.CanvasTexture(canvas);
  }
}
