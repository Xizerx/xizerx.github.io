const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const sleep = ms => new Promise(r => setTimeout(r, reduced ? 0 : ms));
$("#yr").textContent = new Date().getFullYear();

/* theme */
const root = document.documentElement;
function setTheme(t) { root.dataset.theme = t; try { localStorage.setItem("theme", t); } catch (e) {} }
try { const t = localStorage.getItem("theme"); if (t) root.dataset.theme = t; else if (matchMedia("(prefers-color-scheme: light)").matches) root.dataset.theme = "light"; } catch (e) {}
$("#themeBtn").onclick = () => setTheme(root.dataset.theme === "light" ? "dark" : "light");

/* rotating role */
const roles = ["Software engineer.", "AI engineer.", "Cloud builder.", "Data scientist.", "Industrial engineer."];
(async function rotate() {
  const el = $("#rot"); let i = 0; if (!el) return;
  if (reduced) { el.textContent = roles[0]; return; }
  while (true) {
    const w = roles[i++ % roles.length];
    for (let k = 1; k <= w.length; k++) { el.textContent = w.slice(0, k); await sleep(55); }
    await sleep(1700);
    for (let k = w.length; k >= 0; k--) { el.textContent = w.slice(0, k); await sleep(25); }
    await sleep(250);
  }
})();

/* particles */
(function particles() {
  const c = $("#particles"); if (!c) return; const ctx = c.getContext("2d");
  let W, H, pts = [], mouse = { x: -999, y: -999 };
  function size() {
    const d = devicePixelRatio || 1; W = c.clientWidth; H = c.clientHeight;
    c.width = W * d; c.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    const n = Math.min(110, Math.floor(W * H / 12000));
    pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35 }));
  }
  size(); addEventListener("resize", size);
  c.parentElement.addEventListener("pointermove", e => { const r = c.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; });
  c.parentElement.addEventListener("pointerleave", () => mouse = { x: -999, y: -999 });
  function frame() {
    const cs = getComputedStyle(root), a = cs.getPropertyValue("--accent").trim(), b = cs.getPropertyValue("--accent-2").trim();
    ctx.clearRect(0, 0, W, H);
    for (const p of pts) {
      const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
      if (d2 < 14000) { const f = 1.2 / Math.sqrt(d2 + 1); p.vx += dx * f * .05; p.vy += dy * f * .05; }
      p.vx *= .985; p.vy *= .985; p.vx += (Math.random() - .5) * .02; p.vy += (Math.random() - .5) * .02;
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
    }
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
      const p = pts[i], q = pts[j], d = Math.hypot(p.x - q.x, p.y - q.y);
      if (d < 120) { ctx.globalAlpha = (1 - d / 120) * .35; ctx.strokeStyle = a; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
    }
    ctx.globalAlpha = .8;
    for (const p of pts) { ctx.fillStyle = b; ctx.beginPath(); ctx.arc(p.x, p.y, 1.7, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
    if (!reduced) requestAnimationFrame(frame);
  }
  frame();
})();

/* reveal + counters */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add("in");
  $$("[data-count]", e.target).forEach(el => {
    const n = +el.dataset.count, pre = el.dataset.prefix || "", suf = el.dataset.suffix || "", t0 = performance.now();
    (function tick(t) { const k = Math.min(1, (t - t0) / 1200), v = (n * (1 - Math.pow(1 - k, 3))).toFixed(n % 1 ? 1 : 0);
      el.textContent = pre + v + suf; if (k < 1 && !reduced) requestAnimationFrame(tick); else el.textContent = pre + n + suf; })(t0);
  });
  io.unobserve(e.target);
}), { threshold: .15 });
$$(".reveal").forEach(el => io.observe(el));

/* confetti */
function confetti() {
  if (reduced) return;
  const c = $("#confetti"), ctx = c.getContext("2d"); c.width = innerWidth; c.height = innerHeight;
  const cols = ["#7c9cff", "#4fd1c5", "#f6c177", "#ff7aa2", "#b794f4"];
  const bits = Array.from({ length: 160 }, () => ({ x: innerWidth / 2, y: innerHeight / 3, vx: (Math.random() - .5) * 14, vy: Math.random() * -12 - 3, r: Math.random() * 6 + 3, c: cols[Math.random() * 5 | 0], a: Math.random() * 6 }));
  let f = 0; (function step() { ctx.clearRect(0, 0, c.width, c.height);
    bits.forEach(b => { b.vy += .35; b.x += b.vx; b.y += b.vy; b.a += .2; ctx.fillStyle = b.c; ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a); ctx.fillRect(-b.r / 2, -b.r / 4, b.r, b.r / 2); ctx.restore(); });
    if (++f < 150) requestAnimationFrame(step); else ctx.clearRect(0, 0, c.width, c.height); })();
}

/* terminal */
const tw = $("#termWrap"), tb = $("#termBody"), ti = $("#termIn"); let hist = [], hi = 0;
function out(t, cls) { const s = document.createElement("span"); if (cls) s.className = cls; s.textContent = t + "\n"; tb.appendChild(s); tb.scrollTop = tb.scrollHeight; }
const cmds = {
  help: () => "commands: whoami, about, roles, experience, projects, skills, resume, contact, theme, ls, date, clear, exit\n(there may be a hidden one or two)",
  whoami: () => "guest. but you're talking to Yushu Wang: software + AI engineer, Toronto.",
  about: () => "UofT Industrial Engineering 2T6 + PEY (AI + Business minors).\nI ship mobile apps, serverless backends and AI systems that real people use.",
  experience: () => "Casa (Home Technologies Inc.)  Lead Full Stack Engineer  Jun 2026 - Dec 2026\nElement Fleet Management      Engineering Analyst, PEY  May 2025 - May 2026",
  skills: () => "ai:     Claude/OpenAI APIs, AWS Bedrock, MCP, agents, prompt design, evals\nml:     CatBoost, XGBoost, scikit-learn, PyTorch\ncode:   Python, TypeScript, JavaScript, SQL, Java\ncloud:  AWS, PostgreSQL, Terraform, GitHub Actions\napps:   React Native, Expo, React",
  playground: () => "the playground is closed for now. check back soon.",
  roles: () => "software    Software Engineering\nai          AI Engineering\ncloud       Cloud Engineering\ndata        Data Science & Analytics\nprocess     Process Engineering\nconsulting  Consulting & Operations\n(type a name to open that page)",
  software: () => { location.href = "software.html"; return "opening software.html"; },
  ai: () => { location.href = "ai.html"; return "opening ai.html"; },
  cloud: () => { location.href = "cloud.html"; return "opening cloud.html"; },
  data: () => { location.href = "data.html"; return "opening data.html"; },
  process: () => { location.href = "process.html"; return "opening process.html"; },
  consulting: () => { location.href = "consulting.html"; return "opening consulting.html"; },
  home: () => { location.href = "index.html"; return "going home"; },
  projects: () => { closeTerm(); location.href = "index.html#projects"; return ""; },
  resume: () => { open("resume-swe.pdf", "_blank"); return "opening resume-swe.pdf (resume-ai.pdf is next to it)"; },
  contact: () => "email:    yushu.wang@mail.utoronto.ca\nlinkedin: linkedin.com/in/stevenyushuwang\ngithub:   github.com/Xizerx",
  theme: () => { setTheme(root.dataset.theme === "light" ? "dark" : "light"); window.renderTok && renderTok(); return "theme: " + root.dataset.theme; },
  ls: () => "about.txt  roles/  experience/  projects/  skills.json  resume-swe.pdf  resume-ai.pdf  secrets/",
  "cat about.txt": () => cmds.about(),
  "ls secrets": () => "permission denied. nice try.",
  "cd secrets": () => "permission denied. nice try.",
  date: () => new Date().toString(),
  "sudo hire yushu": () => { confetti(); return "[sudo] access granted.\nexcellent decision. sending offer letter... see 'contact'."; },
  "hire yushu": () => "permission denied. try sudo.",
  sudo: () => "sudo what? (hint: you're here to hire someone)",
  "rm -rf /": () => "absolutely not.",
  vim: () => "you are now trapped in vim. just kidding. type 'exit' to leave this terminal though.",
  coffee: () => "  ( (\n   ) )\n ........\n |      |]\n \\      /\n  `----'   brewing. a fine fuel for shipping.",
  clear: () => { tb.innerHTML = ""; return ""; },
  exit: () => { closeTerm(); return ""; },
};
function run(raw) {
  const c = raw.trim().replace(/\s+/g, " "); out("❯ " + raw, "p"); if (!c) return;
  hist.push(raw); hi = hist.length;
  const f = cmds[c.toLowerCase()] || (c.startsWith("echo ") ? () => c.slice(5) : null);
  const r = f ? f() : `command not found: ${c}. type 'help'.`; if (r) out(r, f ? "" : "e");
}
function openTerm() { tw.classList.add("open"); tw.setAttribute("aria-hidden", "false"); if (!tb.textContent) out("yushu.wang terminal v1.0. type 'help' to get started."); setTimeout(() => ti.focus(), 50); }
function closeTerm() { tw.classList.remove("open"); tw.setAttribute("aria-hidden", "true"); ti.blur(); }
$("#termBtn").onclick = openTerm;
tw.addEventListener("click", e => { if (e.target === tw) closeTerm(); });
ti.addEventListener("keydown", e => {
  if (e.key === "Enter") { run(ti.value); ti.value = ""; }
  else if (e.key === "ArrowUp") { hi = Math.max(0, hi - 1); ti.value = hist[hi] || ""; e.preventDefault(); }
  else if (e.key === "ArrowDown") { hi = Math.min(hist.length, hi + 1); ti.value = hist[hi] || ""; e.preventDefault(); }
  else if (e.key === "Escape") closeTerm();
});
addEventListener("keydown", e => {
  const typing = /INPUT|TEXTAREA/.test(document.activeElement.tagName);
  if (e.key === "`" && !typing) { e.preventDefault(); tw.classList.contains("open") ? closeTerm() : openTerm(); }
  else if (e.key === "Escape" && tw.classList.contains("open")) closeTerm();
});

/* close an open menu when clicking elsewhere or pressing Escape */
addEventListener("click", e => $$("details.menu[open]").forEach(d => { if (!d.contains(e.target)) d.open = false; }));
addEventListener("keydown", e => { if (e.key === "Escape") $$("details.menu[open]").forEach(d => d.open = false); });
