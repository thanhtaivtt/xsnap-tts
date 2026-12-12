// XSnap TTS landing page. No dependencies. Everything here improves a page
// that already works without JavaScript: audio has native controls and
// download links point at the releases page until real assets are found.
(() => {
  document.documentElement.classList.add("js");
  const strings = JSON.parse(document.getElementById("strings")?.textContent || "{}");

  // ------------------------------------------------------------ waveform

  const BRASS = "#e3b04b";
  const LIVE = "#58c4c6";
  const DIM = "rgba(227,176,75,0.28)";

  /** Peak per bar from decoded audio; falls back to a gentle made-up shape. */
  async function peaks(url, bars) {
    try {
      const data = await (await fetch(url)).arrayBuffer();
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const buf = await ctx.decodeAudioData(data);
      ctx.close();
      const ch = buf.getChannelData(0);
      const step = Math.floor(ch.length / bars);
      const out = [];
      for (let b = 0; b < bars; b++) {
        let sum = 0;
        for (let i = b * step, end = i + step; i < end; i += 16) sum += ch[i] * ch[i];
        out.push(Math.sqrt(sum / (step / 16)));
      }
      const max = Math.max(...out, 1e-6);
      return out.map((v) => Math.max(0.06, Math.pow(v / max, 0.7)));
    } catch {
      return Array.from({ length: bars }, (_, i) => 0.25 + 0.6 * Math.abs(Math.sin(i * 0.37) * Math.cos(i * 0.11)));
    }
  }

  function drawWave(canvas, values, progress) {
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }
    const g = canvas.getContext("2d");
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    const n = values.length;
    const gap = w / n;
    const bw = Math.max(2, gap * 0.56);
    for (let i = 0; i < n; i++) {
      const bh = Math.max(3, values[i] * h * 0.94);
      const x = i * gap + (gap - bw) / 2;
      const played = (i + 0.5) / n <= progress;
      g.fillStyle = progress === 0 ? BRASS : played ? LIVE : DIM;
      g.beginPath();
      g.roundRect(x, (h - bh) / 2, bw, bh, bw / 2);
      g.fill();
    }
  }

  // --------------------------------------------------------- hero player

  const player = document.querySelector(".player");
  if (player) {
    const audio = player.querySelector("audio");
    const canvas = player.querySelector(".wave");
    const play = player.querySelector(".play");
    const caption = player.querySelector(".caption");
    const chips = [...player.querySelectorAll(".voice")];
    let values = [];
    let raf = 0;
    const bars = () => Math.max(48, Math.min(140, Math.floor(canvas.clientWidth / 9)));

    const render = () => drawWave(canvas, values, audio.duration ? audio.currentTime / audio.duration : 0);
    const loop = () => {
      render();
      if (!audio.paused) raf = requestAnimationFrame(loop);
    };

    async function select(chip, autoplay) {
      chips.forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
      const src = chip.dataset.src;
      if (audio.getAttribute("src") !== src) {
        audio.src = src;
        values = await peaks(src, bars());
        render();
      }
      caption.innerHTML = "";
      const who = document.createElement("b");
      who.textContent = `${chip.dataset.name}, ${chip.dataset.lang}. `;
      caption.append(who, document.createTextNode(chip.dataset.text));
      play.setAttribute("aria-label", `${strings.play || "Play"} ${chip.dataset.name}`);
      if (autoplay) audio.play().catch(() => {});
    }

    chips.forEach((chip) => chip.addEventListener("click", () => select(chip, true)));
    play.addEventListener("click", () => (audio.paused ? audio.play().catch(() => {}) : audio.pause()));
    canvas.addEventListener("click", (e) => {
      if (!audio.duration) return;
      const r = canvas.getBoundingClientRect();
      audio.currentTime = ((e.clientX - r.left) / r.width) * audio.duration;
      if (audio.paused) audio.play().catch(() => {});
      render();
    });
    audio.addEventListener("play", () => {
      play.setAttribute("aria-pressed", "true");
      loop();
    });
    audio.addEventListener("pause", () => {
      play.setAttribute("aria-pressed", "false");
      cancelAnimationFrame(raf);
      render();
    });
    audio.addEventListener("ended", () => {
      audio.currentTime = 0;
      render();
    });
    new ResizeObserver(() => {
      const chip = chips.find((c) => c.getAttribute("aria-pressed") === "true");
      if (chip) peaks(chip.dataset.src, bars()).then((v) => ((values = v), render()));
    }).observe(canvas);

    select(chips[0], false);
  }

  // ------------------------------------------------ subtitle timeline demo

  const timeline = document.querySelector(".timeline");
  if (timeline) {
    const audio = timeline.querySelector("audio");
    const head = timeline.querySelector(".head");
    const cues = [...timeline.querySelectorAll(".cues li")];
    const button = timeline.querySelector(".listen");
    const total = Number(timeline.dataset.length);
    let raf = 0;
    const tick = () => {
      const t = audio.currentTime;
      head.style.left = `${Math.min(100, (t / total) * 100)}%`;
      cues.forEach((li) => li.classList.toggle("on", t >= Number(li.dataset.start) && t < Number(li.dataset.end)));
      if (!audio.paused) raf = requestAnimationFrame(tick);
    };
    button.addEventListener("click", () => (audio.paused ? audio.play().catch(() => {}) : audio.pause()));
    audio.addEventListener("play", () => {
      button.setAttribute("aria-pressed", "true");
      button.querySelector("span").textContent = strings.stop || "Stop";
      tick();
    });
    audio.addEventListener("pause", () => {
      button.setAttribute("aria-pressed", "false");
      button.querySelector("span").textContent = strings.listen || "Listen";
      cancelAnimationFrame(raf);
    });
    audio.addEventListener("ended", () => {
      audio.currentTime = 0;
      tick();
    });
  }

  // ----------------------------------------------------------- code tabs

  document.querySelectorAll("[data-tabs]").forEach((box) => {
    const tabs = [...box.querySelectorAll('[role="tab"]')];
    const show = (tab) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
      });
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => show(tab));
      tab.addEventListener("keydown", (e) => {
        const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (!d) return;
        const next = tabs[(i + d + tabs.length) % tabs.length];
        show(next);
        next.focus();
      });
    });
    show(tabs[0]);
  });

  // ----------------------------------------------------------- downloads

  const RELEASES = "https://github.com/thanhtaivtt/xsnap-tts/releases/latest";
  const platform = (() => {
    const p = (navigator.userAgentData?.platform || navigator.platform || navigator.userAgent).toLowerCase();
    if (p.includes("mac")) return "mac";
    if (p.includes("win")) return "windows";
    return "other";
  })();

  const hero = document.querySelector("[data-hero-download]");
  if (hero && platform !== "other") {
    hero.querySelector("span").textContent = strings[platform === "mac" ? "forMac" : "forWindows"];
  }
  document.querySelectorAll(`.downloads li[data-os="${platform}"]`).forEach((li) => li.classList.add("mine"));

  const MATCH = {
    "mac-arm": (n) => n.endsWith(".dmg") && n.includes("aarch64"),
    "mac-intel": (n) => n.endsWith(".dmg") && (n.includes("x64") || n.includes("x86_64")),
    windows: (n) => n.endsWith("-setup.exe"),
  };

  fetch("https://api.github.com/repos/thanhtaivtt/xsnap-tts/releases/latest", { headers: { Accept: "application/vnd.github+json" } })
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((release) => {
      const assets = release.assets || [];
      const urls = {};
      for (const [key, match] of Object.entries(MATCH)) {
        const asset = assets.find((a) => match(a.name));
        if (asset) urls[key] = asset.browser_download_url;
      }
      document.querySelectorAll("[data-asset]").forEach((a) => {
        if (urls[a.dataset.asset]) a.href = urls[a.dataset.asset];
      });
      if (hero) {
        const key = platform === "mac" ? "mac-arm" : platform === "windows" ? "windows" : null;
        hero.href = (key && urls[key]) || "#download";
      }
      const version = document.querySelector(".version");
      if (version && release.tag_name) {
        version.textContent = (strings.version || "Latest version: {v}").replace("{v}", release.tag_name.replace(/^v/, ""));
      }
    })
    .catch(() => {
      // No release yet, offline, or rate-limited: the links already go to the releases page.
      document.querySelectorAll("[data-asset]").forEach((a) => (a.href = RELEASES));
    });

})();
