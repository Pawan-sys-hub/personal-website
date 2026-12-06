// ─────────────────────────────────────────────────────────────
// ABOUT SECTION — living particle orb (Three.js + custom shaders)
//
// What you see:
//   • ~16,000 particles on a sphere that ripples and breathes,
//     coloured cyan → violet by a flowing noise field
//   • A soft glowing core and tilted particle orbits around it
//   • Floating dust in the background
//
// Interaction:
//   • The orb turns towards the cursor and gets more energetic on hover
//   • Click / tap sends a shockwave across the surface
//
// Performance:
//   • Three.js loads only when the About section is near the screen.
//   • All motion runs on the GPU; rendering pauses off screen.
//   • Rendered at the screen's pixel density (up to 2×) for sharp edges.
//   • "Reduce motion" users get a single still frame.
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

// 3D simplex noise (Ashima Arts / Stefan Gustavson, MIT licence)
const NOISE = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);
  const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;
  vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
  m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;

function init(THREE) {
  // ── Renderer (stop here if the device has no WebGL) ──────────
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch (e) {
    return;
  }
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(pixelRatio);
  box.append(renderer.domElement);
  box.classList.add("is-3d");

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0, 8.6);

  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const small = Math.min(window.innerWidth, window.innerHeight) < 600;
  const isLight = () => document.documentElement.dataset.theme === "light";

  // Shared uniforms: time, hover energy, click shockwave, theme colours
  const uniforms = {
    uTime: { value: 0 },
    uEnergy: { value: 0 },
    uPulse: { value: -10 },
    uPixelRatio: { value: pixelRatio },
    uColorA: { value: new THREE.Color() },
    uColorB: { value: new THREE.Color() },
    uColorC: { value: new THREE.Color() },
    uLight: { value: 0 },
  };

  function applyTheme() {
    const light = isLight();
    uniforms.uLight.value = light ? 1 : 0;
    uniforms.uColorA.value.set(light ? "#0891b2" : "#22d3ee"); // cyan
    uniforms.uColorB.value.set(light ? "#7c3aed" : "#a78bfa"); // violet
    uniforms.uColorC.value.set(light ? "#2563eb" : "#e0f2fe"); // highlight
    const blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
    [orbMaterial, ringMaterial, dustMaterial, coreMaterial].forEach(m => {
      m.blending = blending;
      m.needsUpdate = true;
    });
  }

  const group = new THREE.Group();
  scene.add(group);

  // ── 1. The orb: particles on a Fibonacci sphere ─────────────
  const ORB_COUNT = small ? 9000 : 16000;
  const orbPositions = new Float32Array(ORB_COUNT * 3);
  const orbRandom = new Float32Array(ORB_COUNT);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < ORB_COUNT; i++) {
    const y = 1 - (i / (ORB_COUNT - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = golden * i;
    orbPositions.set([Math.cos(theta) * r, y, Math.sin(theta) * r], i * 3);
    orbRandom[i] = Math.random();
  }
  const orbGeometry = new THREE.BufferGeometry();
  orbGeometry.setAttribute("position", new THREE.BufferAttribute(orbPositions, 3));
  orbGeometry.setAttribute("aRandom", new THREE.BufferAttribute(orbRandom, 1));

  const orbMaterial = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      uniform float uTime, uEnergy, uPulse, uPixelRatio;
      attribute float aRandom;
      varying float vNoise;
      varying float vFacing;
      varying float vRandom;
      varying float vWave;
      ${NOISE}
      void main() {
        vec3 p = position;
        float t = uTime * 0.22;
        // two octaves of flowing noise push particles in and out
        float n = snoise(p * 1.35 + vec3(t, t * 0.8, -t * 0.6));
        float n2 = snoise(p * 3.2 - vec3(t * 1.6));
        float amp = 0.18 + uEnergy * 0.16;
        // click shockwave: a ring travelling from the "north pole" down
        float since = uTime - uPulse;
        float dist = acos(clamp(p.y, -1.0, 1.0));
        float wave = exp(-pow((dist - since * 2.2) * 3.2, 2.0)) * exp(-since * 0.9);
        float breathe = sin(uTime * 0.9) * 0.025;
        float disp = 1.6 + n * amp + n2 * 0.045 + wave * 0.38 + breathe;
        vec3 pos = p * disp;
        vec4 mv = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mv;
        float size = (1.6 + aRandom * 2.2) * (1.0 + wave * 1.5 + max(n, 0.0) * 0.8);
        gl_PointSize = size * uPixelRatio * (6.5 / -mv.z);
        vNoise = n;
        vRandom = aRandom;
        vWave = wave;
        vec3 worldNormal = normalize(mat3(modelMatrix) * p);
        vFacing = dot(worldNormal, vec3(0.0, 0.0, 1.0)) * 0.5 + 0.5;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColorA, uColorB, uColorC;
      uniform float uLight, uTime;
      varying float vNoise;
      varying float vFacing;
      varying float vRandom;
      varying float vWave;
      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float d = length(c);
        if (d > 0.5) discard;
        float soft = smoothstep(0.5, 0.0, d);
        float mixer = smoothstep(-0.55, 0.65, vNoise + sin(uTime * 0.3 + vRandom * 6.2831) * 0.15);
        vec3 col = mix(uColorA, uColorB, mixer);
        col = mix(col, uColorC, smoothstep(0.55, 1.0, vNoise) * 0.6 + vWave * 0.7);
        // particles on the far side fade, giving real depth
        float depth = mix(0.12, 1.0, pow(vFacing, 1.4));
        float alpha = soft * depth * mix(0.85, 0.95, uLight);
        gl_FragColor = vec4(col, alpha);
      }`,
  });
  group.add(new THREE.Points(orbGeometry, orbMaterial));

  // ── 2. Glowing core (a camera-facing sprite drawn by a shader) ─
  const coreMaterial = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        mv.xy += position.xy;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColorA, uColorB;
      uniform float uTime, uEnergy, uLight;
      varying vec2 vUv;
      void main() {
        float d = length(vUv - 0.5) * 2.0;
        float pulse = 0.85 + sin(uTime * 1.4) * 0.08 + uEnergy * 0.25;
        float glow = pow(max(1.0 - d, 0.0), 2.6) * pulse;
        vec3 col = mix(uColorB, uColorA, smoothstep(0.0, 0.7, d));
        gl_FragColor = vec4(col, glow * mix(0.75, 0.35, uLight));
      }`,
  });
  const core = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.6), coreMaterial);
  group.add(core);

  // ── 3. Orbit rings: particles flowing around tilted paths ────
  const RING_COUNT = small ? 1400 : 2600;
  const ringData = new Float32Array(RING_COUNT * 3); // ring id, angle, random
  const ringPos = new Float32Array(RING_COUNT * 3);
  for (let i = 0; i < RING_COUNT; i++) {
    ringData.set([i % 3, Math.random() * Math.PI * 2, Math.random()], i * 3);
  }
  const ringGeometry = new THREE.BufferGeometry();
  ringGeometry.setAttribute("position", new THREE.BufferAttribute(ringPos, 3));
  ringGeometry.setAttribute("aData", new THREE.BufferAttribute(ringData, 3));
  const ringMaterial = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      uniform float uTime, uPixelRatio, uEnergy;
      attribute vec3 aData;
      varying float vRing;
      varying float vFade;
      mat3 rotX(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,-s,0.,s,c);}
      mat3 rotZ(float a){float c=cos(a),s=sin(a);return mat3(c,-s,0.,s,c,0.,0.,0.,1.);}
      void main() {
        float ring = aData.x;
        float speed = (0.18 + ring * 0.07) * (1.0 + uEnergy * 0.8) * (ring == 1.0 ? -1.0 : 1.0);
        float a = aData.y + uTime * speed;
        float radius = 2.35 + ring * 0.38 + (aData.z - 0.5) * 0.12;
        vec3 p = vec3(cos(a) * radius, (aData.z - 0.5) * 0.05, sin(a) * radius);
        p = rotZ(0.35 - ring * 0.55) * rotX(1.15 + ring * 0.32) * p;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        // a bright "comet" travels around each ring
        float head = fract((a - uTime * 0.0) / 6.2831853 + ring * 0.33);
        vFade = 0.25 + 0.75 * pow(head, 6.0);
        gl_PointSize = (1.2 + aData.z * 1.6 + vFade * 2.0) * uPixelRatio * (6.5 / -mv.z);
        vRing = ring;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColorA, uColorB;
      uniform float uLight;
      varying float vRing;
      varying float vFade;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        vec3 col = vRing == 1.0 ? uColorB : uColorA;
        gl_FragColor = vec4(col, smoothstep(0.5, 0.0, d) * vFade * mix(0.8, 0.9, uLight));
      }`,
  });
  group.add(new THREE.Points(ringGeometry, ringMaterial));

  // ── 4. Background dust ───────────────────────────────────────
  const DUST_COUNT = small ? 250 : 500;
  const dustPos = new Float32Array(DUST_COUNT * 3);
  for (let i = 0; i < DUST_COUNT; i++) {
    dustPos.set([(Math.random() - 0.5) * 12, (Math.random() - 0.5) * 12, (Math.random() - 0.5) * 6 - 2], i * 3);
  }
  const dustGeometry = new THREE.BufferGeometry();
  dustGeometry.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
  const dustMaterial = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      uniform float uTime, uPixelRatio;
      varying float vTw;
      void main() {
        vec3 p = position;
        p.y += sin(uTime * 0.2 + p.x) * 0.25;
        p.x += cos(uTime * 0.15 + p.z) * 0.2;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        vTw = 0.4 + 0.6 * sin(uTime * 1.3 + position.x * 7.0 + position.y * 3.0) * 0.5 + 0.3;
        gl_PointSize = 1.6 * uPixelRatio * (6.5 / -mv.z);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColorA;
      varying float vTw;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        gl_FragColor = vec4(uColorA, smoothstep(0.5, 0.0, d) * vTw * 0.5);
      }`,
  });
  scene.add(new THREE.Points(dustGeometry, dustMaterial));

  applyTheme();
  new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  // ── Sizing: always render at the box's real pixel size ──────
  function resize() {
    const { width, height } = box.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    if (reduceMotion) render();
  }
  new ResizeObserver(resize).observe(box);
  resize();

  // ── Interaction ──────────────────────────────────────────────
  const pointer = { x: 0, y: 0, inside: false };
  box.addEventListener("pointermove", e => {
    const r = box.getBoundingClientRect();
    pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    pointer.y = ((e.clientY - r.top) / r.height) * 2 - 1;
    pointer.inside = true;
  });
  box.addEventListener("pointerleave", () => {
    pointer.inside = false;
    pointer.x = pointer.y = 0;
  });
  box.addEventListener("pointerdown", () => {
    uniforms.uPulse.value = uniforms.uTime.value;
  });

  // ── Render loop (paused when off screen / tab hidden) ────────
  const clock = new THREE.Clock();
  let running = false;
  let spin = 0;

  function render() {
    renderer.render(scene, camera);
  }

  function frame() {
    if (!running) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    uniforms.uTime.value += dt;
    const target = pointer.inside ? 1 : 0;
    uniforms.uEnergy.value += (target - uniforms.uEnergy.value) * 0.04;

    spin += dt * (0.12 + uniforms.uEnergy.value * 0.12);
    group.rotation.y += (spin + pointer.x * 0.6 - group.rotation.y) * 0.06;
    group.rotation.x += (pointer.y * 0.4 + 0.15 - group.rotation.x) * 0.06;

    render();
    requestAnimationFrame(frame);
  }

  function start() {
    if (running || reduceMotion) return;
    running = true;
    clock.getDelta();
    requestAnimationFrame(frame);
  }
  function stop() {
    running = false;
  }

  if (reduceMotion) {
    uniforms.uTime.value = 12;
    group.rotation.set(0.15, 0.6, 0);
    render();
  } else {
    // A welcome shockwave the first time it appears.
    uniforms.uPulse.value = 0.4;
    new IntersectionObserver(([entry]) => (entry.isIntersecting && !document.hidden ? start() : stop())).observe(box);
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
  }
}
