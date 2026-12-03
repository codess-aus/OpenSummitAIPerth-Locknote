/* One scene model connects the river, HUD, soundtrack and 25-minute pitch. */
(() => {
  "use strict";
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const SCENES = JSON.parse($("#scene-data")?.textContent || "[]");
  const acts = $$(".act");
  const status = (message) => { $("#status").textContent = message; };
  const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
  let active = 0;
  let introRunning = false;
  let finishIntro = () => {};
  let pitchTick = () => {};
  let pitchHidden = () => {};

  const Sound = {
    ctx: null, on: false, bed: null, pulseTimer: null,
    init() {
      if (this.ctx) return;
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) throw new Error("Web Audio is not available in this browser.");
      const ctx = this.ctx = new Audio();
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -20;
      compressor.ratio.value = 4;
      this.master = ctx.createGain();
      this.master.gain.value = 0.45;
      this.master.connect(compressor).connect(ctx.destination);
      const impulse = ctx.createBuffer(2, ctx.sampleRate * 3.2, ctx.sampleRate);
      for (let channel = 0; channel < 2; channel++) {
        const samples = impulse.getChannelData(channel);
        for (let i = 0; i < samples.length; i++) samples[i] = (Math.random() * 2 - 1) * (1 - i / samples.length) ** 3;
      }
      const reverb = ctx.createConvolver();
      reverb.buffer = impulse;
      this.wet = ctx.createGain();
      this.wet.gain.value = 0.42;
      this.wet.connect(reverb).connect(this.master);
    },
    tone(frequency, duration, { type = "sine", volume = 0.06, attack = 0.03, delay = 0, glide = frequency } = {}) {
      if (!this.on) return;
      const t = this.ctx.currentTime + delay;
      const oscillator = this.ctx.createOscillator(), envelope = this.ctx.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, t);
      oscillator.frequency.exponentialRampToValueAtTime(glide, t + duration);
      envelope.gain.setValueAtTime(0.0001, t);
      envelope.gain.exponentialRampToValueAtTime(volume, t + attack);
      envelope.gain.exponentialRampToValueAtTime(0.0001, t + duration);
      oscillator.connect(envelope);
      envelope.connect(this.master);
      envelope.connect(this.wet);
      oscillator.start(t);
      oscillator.stop(t + duration + 0.05);
    },
    wash() {
      if (!this.on) return;
      const ctx = this.ctx, buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
      source.buffer = buffer;
      filter.type = "lowpass"; filter.frequency.value = 480;
      const t = ctx.currentTime;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.07, t + 0.6);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 2);
      source.connect(filter).connect(gain);
      gain.connect(this.master); gain.connect(this.wet);
      source.start(); source.stop(t + 2);
    },
    motif() {
      [293.66, 369.99, 440, 587.33].forEach((f, i) => {
        this.tone(f, 2.8, { delay: i * 0.38, volume: 0.07 });
        this.tone(f * 2.003, 1.4, { delay: i * 0.38, volume: 0.012 });
      });
    },
    disruption() { this.wash(); this.tone(146.83, 2.6, { type: "triangle", glide: 110, attack: 0.8, volume: 0.045 }); },
    scene(index) { this.tone([293.66, 329.63, 369.99, 440][index % 4], 2.3, { attack: 0.12, volume: 0.035 }); },
    feedback() { this.tone(659.25, 0.7, { type: "triangle", volume: 0.025 }); this.tone(880, 1.1, { delay: 0.12, volume: 0.018 }); },
    finale() { [146.83, 220, 293.66, 369.99, 440, 659.25].forEach((f, i) => this.tone(f, 6, { delay: i * 0.16, attack: 1.3, volume: 0.048 })); },
    startBed() {
      if (!this.on || this.bed) return;
      const ctx = this.ctx, gain = ctx.createGain(), filter = ctx.createBiquadFilter();
      filter.type = "lowpass"; filter.frequency.value = 420;
      gain.gain.value = 0.0001;
      gain.gain.exponentialRampToValueAtTime(0.045, ctx.currentTime + 3);
      const voices = [73.416, 110, 146.83, 185].map((frequency, index) => {
        const o = ctx.createOscillator();
        o.type = index % 2 ? "triangle" : "sine";
        o.frequency.value = frequency; o.detune.value = index % 2 ? 3 : -3;
        o.connect(filter); o.start(); return o;
      });
      const breath = ctx.createOscillator(), depth = ctx.createGain();
      breath.frequency.value = 0.065; depth.gain.value = 150;
      breath.connect(depth).connect(filter.frequency); breath.start();
      filter.connect(gain); gain.connect(this.master); gain.connect(this.wet);
      this.bed = { gain, voices: [...voices, breath] };
      let pulse = 0;
      this.pulseTimer = setInterval(() => {
        if (document.hidden || !this.on) return;
        this.tone(73.416, 2.5, { attack: 0.7, volume: 0.035 });
        if (++pulse % 4 === 0) this.tone([440, 587.33, 659.25, 369.99][(pulse / 4) % 4], 4, { attack: 0.2, volume: 0.018 });
      }, 2400);
    },
    stopBed() {
      clearInterval(this.pulseTimer);
      this.bed?.voices.forEach((voice) => voice.stop());
      this.bed = null;
    },
    duck(speaking) { this.bed?.gain.gain.setTargetAtTime(speaking ? 0.012 : 0.045, this.ctx.currentTime, 0.3); },
    async toggle(force = !this.on) {
      try {
        this.init();
        this.on = force;
        if (this.on) { await this.ctx.resume(); this.startBed(); }
        else { this.stopBed(); await this.ctx.suspend(); }
        $("#sound").textContent = this.on ? "Sound on" : "Sound off";
        $("#sound").setAttribute("aria-pressed", String(this.on));
        $("#sound").setAttribute("aria-label", this.on ? "Mute spa soundscape" : "Enable optional spa soundscape");
      } catch (error) {
        this.on = false;
        this.stopBed();
        $("#sound").textContent = "Audio unavailable";
        $("#sound").setAttribute("aria-pressed", "false");
        status(`The soundscape could not start: ${error.message} You can continue silently.`);
      }
    }
  };
  $("#sound").hidden = false;
  $("#sound").addEventListener("click", () => Sound.toggle());

  const canvas = $("#world"), ctx = canvas.getContext("2d");
  let width = innerWidth, height = innerHeight, raf = null, last = performance.now();
  let pointer = { x: 0, y: 0 }, world = { hue: 39, energy: 0.6, density: 1, meter: 8 };
  const target = { ...world };
  // Depth changes the current speed, focal size and pointer/scroll parallax.
  let particles = [];
  function resize() {
    width = innerWidth; height = innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = width * dpr; canvas.height = height * dpr; ctx.scale(dpr, dpr);
    const count = width < 700 ? 600 : 1500;
    if (particles.length !== count) particles = Array.from({ length: count }, () => ({
      x: Math.random(), y: Math.random(), z: Math.floor(Math.random() * 3),
      phase: Math.random() * Math.PI * 2, seed: Math.random()
    }));
  }
  function drawWorld(now, dt) {
    ctx.clearRect(0, 0, width, height);
    for (const key of Object.keys(world)) world[key] += (target[key] - world[key]) * Math.min(1, dt * 2);
    // Broad caustic currents echo the small handover thread and the intro.
    for (let layer = 0; layer < 3; layer++) {
      ctx.beginPath();
      for (let x = 0; x <= width + 15; x += 15) {
        const y = height * (0.57 + layer * 0.1) + Math.sin(x / width * 8 + now * 0.00015 + layer) * (20 + world.energy * 15);
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = `hsla(${world.hue},85%,70%,${0.04 + layer * 0.012})`;
      ctx.lineWidth = 1 + layer * 0.5; ctx.stroke();
    }
    for (const p of particles) {
      if (p.seed > world.density) continue;
      const depth = (p.z + 1) / 3;
      p.x = (p.x + dt * 0.007 * depth * world.energy) % 1;
      p.y = (p.y - dt * 0.004 * depth * world.energy + 1) % 1;
      const x = p.x * width + Math.sin(now * 0.0004 + p.phase) * 11 * depth + pointer.x * depth * 14;
      const y = ((p.y * height + Math.cos(now * 0.0003 + p.phase) * 8 - scrollY * depth * 0.035 + pointer.y * depth * 10) % height + height) % height;
      const twinkle = 0.35 + Math.sin(now * 0.0012 + p.phase) * 0.3;
      ctx.fillStyle = `hsla(${p.seed > 0.75 ? 175 : world.hue},85%,${65 + depth * 20}%,${twinkle * depth * 0.6})`;
      const size = 0.5 + depth * 1.3;
      // Stretched water glints sit behind round, softly focused near sparks.
      ctx.fillRect(x, y, size * (p.z === 0 ? 4 : 1), size);
      if (p.z === 2 && p.seed > 0.97) {
        ctx.fillStyle = `hsla(${world.hue},90%,75%,0.045)`;
        ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
      }
    }
    if ($("#meter-fill")) {
      $("#meter-fill").style.width = `${world.meter}%`;
      document.documentElement.style.setProperty("--progress", world.meter / 100);
    }
  }
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!reduced.matches) drawWorld(now, dt);
    pitchTick(now);
    raf = !document.hidden && (!reduced.matches || $("#pitch")?.open) ? requestAnimationFrame(frame) : null;
  }
  function startFrame() {
    if (raf === null && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }
  resize(); startFrame();
  addEventListener("resize", resize);
  addEventListener("pointermove", (event) => {
    pointer = { x: event.clientX / width - 0.5, y: event.clientY / height - 0.5 };
  }, { passive: true });

  function scrollDriver() {
    if (!acts.length) return;
    const midpoint = innerHeight * 0.45;
    let index = 0;
    acts.forEach((act, i) => { if (act.getBoundingClientRect().top < midpoint) index = i; });
    const rect = acts[index].getBoundingClientRect();
    const progress = clamp((midpoint - rect.top) / rect.height);
    const a = SCENES[index], b = SCENES[Math.min(index + 1, SCENES.length - 1)];
    for (const key of Object.keys(target)) target[key] = a[key] + (b[key] - a[key]) * progress;
    if (index !== active) {
      active = index;
      $$(".scene-nav a").forEach((a, i) => {
        if (i === index) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current");
      });
      if (!introRunning && !$("#pitch")?.open) index === SCENES.length - 1 ? Sound.finale() : Sound.scene(index);
    }
    $("#meter-label").textContent = `${String(index + 1).padStart(2, "0")} / ${a.label}`;
    if (reduced.matches) $("#meter-fill").style.width = `${target.meter}%`;
  }
  addEventListener("scroll", scrollDriver, { passive: true });
  if ("IntersectionObserver" in window && !reduced.matches) {
    document.documentElement.classList.add("js-motion");
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) entry.target.classList.add("is-in"); });
    }, { threshold: 0.06 });
    acts.forEach((act) => observer.observe(act));
  }
  scrollDriver();

  if (acts.length) {
    const entry = $("#entry"), intro = $("#cold-open");
    let introRaf = null;
    finishIntro = () => {
      introRunning = false; cancelAnimationFrame(introRaf);
      entry.hidden = true; intro.hidden = true;
      document.body.classList.remove("gated");
      acts[0].classList.add("is-in");
      $("#main").setAttribute("tabindex", "-1"); $("#main").focus({ preventScroll: true });
      scrollDriver();
    };
    function runIntro() {
      entry.hidden = true; intro.hidden = false; introRunning = true;
      $("#skip-cold").focus();
      const ink = $("#intro-canvas"), pen = ink.getContext("2d");
      const scale = Math.min(devicePixelRatio || 1, 1.5);
      ink.width = innerWidth * scale; ink.height = innerHeight * scale; pen.scale(scale, scale);
      const w = innerWidth, h = innerHeight;
      let elapsed = 0, previous = performance.now(), cueIndex = 0;
      const cues = [
        [0, "We have enough tabs open.", () => Sound.motif()],
        [2.7, "We don't need one more answer.", () => Sound.disruption()],
        [5.1, "We need a little room to breathe.", () => Sound.scene(2)],
        [6.8, "Hand over the job. Keep the final yes.", () => Sound.finale()]
      ];
      function draw(now) {
        if (!introRunning) return;
        if (!document.hidden) elapsed += Math.min((now - previous) / 1000, 0.1);
        previous = now;
        while (cueIndex < cues.length && elapsed >= cues[cueIndex][0]) {
          const [, caption, sound] = cues[cueIndex++];
          $("#intro-caption").textContent = caption; sound();
        }
        pen.clearRect(0, 0, w, h);
        const morph = clamp((elapsed - 4.2) / 2.6);
        const ease = morph * morph * (3 - 2 * morph);
        const radius = Math.min(w * 0.27, 145);
        for (let strand = 0; strand < 4; strand++) {
          pen.beginPath();
          for (let j = 0; j < 220 * clamp(elapsed / 2); j++) {
            const p = j / 219, angle = p * Math.PI * 2 - Math.PI / 2;
            const breakOffset = elapsed > 2.7 && elapsed < 4.6 ? Math.sin(j * 0.2) * 12 * Math.sin(elapsed * 3) : 0;
            const x1 = w / 2 + Math.cos(angle) * (radius + strand * 7) + breakOffset;
            const y1 = h * 0.32 + Math.sin(angle) * (radius + strand * 7) * 0.44;
            const x2 = p * w;
            const y2 = h * (0.24 + strand * 0.045) + Math.sin(p * 9 + elapsed * 0.4 + strand * 0.6) * 35;
            const x = x1 + (x2 - x1) * ease, y = y1 + (y2 - y1) * ease;
            if (j === 0) pen.moveTo(x, y); else pen.lineTo(x, y);
          }
          pen.strokeStyle = strand === 3 && morph > 0.5 ? "#79e3cb" : `rgba(255,${183 + strand * 12},95,${0.9 - strand * 0.17})`;
          pen.lineWidth = strand ? 1 : 2; pen.shadowBlur = 20; pen.shadowColor = "#ffba53"; pen.stroke();
        }
        if (elapsed >= 8.5) finishIntro(); else introRaf = requestAnimationFrame(draw);
      }
      introRaf = requestAnimationFrame(draw);
    }
    function enter(withSound) {
      $("#enter-sound").disabled = true; $("#enter-silent").disabled = true;
      // Start audio inside the click gesture, but never wait for it: the intro always runs.
      if (withSound) Sound.toggle(true).catch(() => {});
      if (reduced.matches) finishIntro(); else runIntro();
    }
    $("#enter-sound").onclick = () => enter(true);
    $("#enter-silent").onclick = () => enter(false);
    $("#skip-intro").onclick = finishIntro; $("#skip-cold").onclick = finishIntro;
    if (!location.hash && !reduced.matches) {
      entry.hidden = false; document.body.classList.add("gated"); $("#enter-silent").focus();
    }
    // Keep keyboard focus inside the visible entry gate without hiding the static story.
    addEventListener("keydown", (event) => {
      if (entry.hidden) return;
      if (event.key === "Escape") { finishIntro(); return; }
      if (event.key !== "Tab") return;
      const buttons = [...entry.querySelectorAll("button:not(:disabled)")];
      const first = buttons[0], last = buttons[buttons.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    });
  }

  $$(".copy-button").forEach((button) => {
    button.hidden = false;
    button.addEventListener("click", async () => {
      const pre = button.closest(".recipe").querySelector("pre");
      try {
        await navigator.clipboard.writeText(pre.textContent.trim());
        button.textContent = "Copied ✓"; status("Prompt copied. Replace any placeholders before use."); Sound.feedback();
        setTimeout(() => { button.textContent = "Copy prompt ↗"; }, 2200);
      } catch (error) {
        const range = document.createRange(); range.selectNodeContents(pre);
        const selection = getSelection(); selection.removeAllRanges(); selection.addRange(range);
        button.textContent = "Select & copy manually";
        status(`Clipboard access failed: ${error.message}. The prompt is selected; use your browser's Copy command.`);
      }
    });
  });
  if ($("#job-type")) {
    const recommendations = {
      prep: "Start with workflow 1: delegate the prep. Bring one enquiry, one diary and three relevant examples.",
      source: "Start with workflow 2: one source, many outputs. Bring one approved document and three audiences.",
      build: "Start with workflow 3: build what you couldn't afford. Write one small issue with acceptance criteria.",
      skill: "Start with workflow 4: teach it once. Save one repeated handover, then test it before scheduling."
    };
    function updateWorkbench() {
      const minutes = Number($("#minutes").value), review = Number($("#review").value), difference = minutes - review;
      $("#minutes-value").value = minutes; $("#review-value").value = review;
      $(".time-before").style.width = `${minutes / 480 * 100}%`;
      $("#time-after").style.width = `${review / 480 * 100}%`;
      $("#time-result").textContent = difference >= 0
        ? `Illustrative difference: ${difference} minutes per week, before setup and rework.`
        : `This scenario adds ${Math.abs(difference)} minutes per week, before setup and rework.`;
      const type = $("#job-type").value;
      $("#recommendation").textContent = recommendations[type];
      $("#recommendation-link").href = `#${type}`;
    }
    $$("#job-type, #minutes, #review").forEach((input) => input.addEventListener("input", updateWorkbench));
    $("#job-type").addEventListener("change", () => Sound.feedback());
    $("#minutes").addEventListener("change", () => Sound.feedback());
    $("#review").addEventListener("change", () => Sound.feedback());
    $("#download-plan").hidden = false;
    $("#download-plan").onclick = () => {
      const job = $("#my-job").value.trim();
      if (!job) { status("Write the job you want to hand over before downloading your plan."); $("#my-job").focus(); return; }
      const text = `MY MONDAY HANDOVER\n\nJob: ${job}\n\nMonday: Record current effort and define good.\nTuesday: Brief the job, sources, output, checks and limits.\nWednesday: Try a small, low-risk example.\nThursday: Test a missing source. Improve one instruction.\nFriday: Compare total effort, quality and rework.\n\nReviewer: __________________\nNever send or publish without approval.\nList anything you couldn't find or weren't sure about.\n\nResources: ${new URL("resources/", location.href.split("#")[0]).href}\n`;
      const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
      const link = document.createElement("a"); link.href = url; link.download = "my-monday-handover.txt"; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      status("Your Monday plan has been downloaded. Your job text has not been submitted."); Sound.feedback();
    };
  }

  if ($("#pitch")) {
    const dialog = $("#pitch"), synth = window.speechSynthesis;
    let index = 0, playing = false, elapsed = 0, previous = 0, speaking = false, version = 0, opener = null;
    let voices = [];
    function stopSpeech() {
      version++; speaking = false; synth?.cancel(); Sound.duck(false);
    }
    function loadVoices() {
      if (!synth) { $("#voice-status").textContent = "Speech synthesis is unavailable. The full script remains readable."; $("#narrate").disabled = true; return; }
      const selected = $("#voice").value;
      voices = synth.getVoices().sort((a, b) => {
        const rank = (v) => (/en-AU|en-GB/i.test(v.lang) ? 4 : 0) + (/natural|premium|enhanced/i.test(v.name) ? 2 : 0);
        return rank(b) - rank(a);
      });
      $("#voice").replaceChildren(new Option("Browser default", ""));
      voices.forEach((voice, i) => $("#voice").add(new Option(`${voice.name} (${voice.lang})`, String(i))));
      if ([...$("#voice").options].some((option) => option.value === selected)) $("#voice").value = selected;
      $("#voice-status").textContent = voices.length ? "Choose a voice. Narration is opt-in. Arrows navigate; Space plays or pauses; Escape closes." : "No narration voices are currently available. Read the script or try a browser with installed voices.";
    }
    function narrate() {
      stopSpeech();
      if (!playing || !$("#narrate").checked || !synth) return;
      if (!voices.length) { $("#voice-status").textContent = "No installed voices found. The script and timed slides remain available."; return; }
      const token = version;
      const utterance = new SpeechSynthesisUtterance(SCENES[index].script.replace(/\([^)]*\)/g, "").replace(/\s+/g, " ").trim());
      const choice = $("#voice").value;
      if (choice !== "") utterance.voice = voices[Number(choice)];
      utterance.rate = 0.93; utterance.pitch = 1; speaking = true; Sound.duck(true);
      utterance.onend = () => { if (token === version) { speaking = false; Sound.duck(false); } };
      utterance.onerror = (event) => {
        if (token !== version) return;
        speaking = false; Sound.duck(false);
        $("#voice-status").textContent = `Narration stopped (${event.error}). The script is still available.`;
      };
      synth.speak(utterance);
    }
    function show(next) {
      stopSpeech(); index = clamp(next, 0, SCENES.length - 1); elapsed = 0; previous = performance.now();
      const scene = SCENES[index];
      const base = new URL($("#arrival .scene-art img").src);
      $("#pitch-art").src = new URL(`${scene.id}.webp`, base).href;
      $("#pitch-art").alt = scene.alt;
      $("#pitch-kicker").textContent = `${String(index + 1).padStart(2, "0")} / ${SCENES.length} · ${scene.kicker}`;
      $("#pitch-title").replaceChildren(document.createTextNode(`${scene.title} `));
      const emphasis = document.createElement("em"); emphasis.textContent = scene.emphasis; $("#pitch-title").append(emphasis);
      $("#pitch-summary").textContent = scene.description;
      $("#pitch-script").textContent = scene.script;
      $("#pitch-script").scrollTop = 0;
      $("#pitch-count").textContent = `${index + 1} / ${SCENES.length} · ${Math.floor(scene.duration / 60)}:${String(scene.duration % 60).padStart(2, "0")}`;
      $("#pitch-prev").disabled = index === 0; $("#pitch-next").disabled = index === SCENES.length - 1;
      $("#pitch-progress").style.width = "0%";
      scene.id === "finale" ? Sound.finale() : Sound.scene(index);
      if (playing) narrate();
    }
    function pause() { playing = false; stopSpeech(); $("#pitch-play").textContent = "Play"; }
    function togglePlay() {
      if (playing) { pause(); return; }
      if ($("#narrate").checked) elapsed = 0; // Restart the act so resumed narration and its clock agree.
      playing = true; previous = performance.now(); $("#pitch-play").textContent = "Pause"; narrate(); startFrame();
    }
    pitchTick = (now) => {
      if (!dialog.open || !playing || document.hidden) { previous = now; return; }
      elapsed += (now - previous) / 1000; previous = now;
      $("#pitch-progress").style.width = `${clamp(elapsed / SCENES[index].duration) * 100}%`;
      if (elapsed >= SCENES[index].duration && !speaking) {
        if (index < SCENES.length - 1) show(index + 1); else pause();
      }
    };
    pitchHidden = pause;
    $$(".pitch-trigger").forEach((button) => {
      button.hidden = false;
      button.onclick = () => { opener = button; dialog.showModal(); show(active); $("#pitch-close").focus(); startFrame(); };
    });
    $("#pitch-prev").onclick = () => show(index - 1);
    $("#pitch-next").onclick = () => show(index + 1);
    $("#pitch-play").onclick = togglePlay;
    $("#pitch-close").onclick = () => dialog.close();
    dialog.addEventListener("close", () => { pause(); opener?.focus({ preventScroll: true }); });
    dialog.addEventListener("keydown", (event) => {
      if (event.target.matches("input,select,option") || (event.key === " " && event.target.matches("button"))) return;
      if (["ArrowRight", "PageDown", "ArrowLeft", "PageUp", " "].includes(event.key)) event.preventDefault();
      if (["ArrowRight", "PageDown"].includes(event.key)) show(index + 1);
      if (["ArrowLeft", "PageUp"].includes(event.key)) show(index - 1);
      if (event.key === " ") togglePlay();
    });
    $("#narrate").onchange = () => {
      if ($("#narrate").checked && playing) { elapsed = 0; narrate(); } else stopSpeech();
      $("#voice-status").textContent = "Narration restarts the current act when resumed. You can mute music independently.";
    };
    $("#voice").onchange = () => { if (playing) { elapsed = 0; narrate(); } };
    $("#show-script").onchange = () => { $("#pitch-script").hidden = !$("#show-script").checked; };
    loadVoices(); synth?.addEventListener("voiceschanged", loadVoices);
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (raf !== null) cancelAnimationFrame(raf); raf = null;
      if (Sound.ctx && Sound.on) Sound.ctx.suspend().catch((error) => status(`Unable to suspend audio: ${error.message}`));
      pitchHidden();
    } else {
      startFrame();
      if (Sound.ctx && Sound.on) Sound.ctx.resume().catch((error) => status(`Tap Sound to resume the soundscape: ${error.message}`));
    }
  });
  reduced.addEventListener("change", () => {
    if (reduced.matches && (introRunning || !$("#entry")?.hidden)) finishIntro();
    if (reduced.matches) document.documentElement.classList.remove("js-motion");
    startFrame();
  });
})();
