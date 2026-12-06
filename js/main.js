/* ==========================================================================
   MI MÁS HERMOSA OBSESIÓN
   Interacciones: entrada cinematográfica, pétalos, música
   y revelados al hacer scroll.
   ========================================================================== */

(() => {
  "use strict";

  const CONFIG = Object.assign({
    musicVolume: 0.55,
    petalDensity: 1
  }, window.AMOR_CONFIG || {});

  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));
  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
  const random = (min, max) => min + Math.random() * (max - min);

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  const body = document.body;
  const main = $("#contenido");
  const threshold = $("#threshold");
  const enterButton = $("#enter-button");
  const progressBar = $("#scroll-progress");
  const chapterNav = $(".chapter-nav");
  const soundButton = $("#sound-toggle");
  const soundLabel = $(".sound-toggle__label", soundButton);

  let hasEntered = false;
  let hasStartedPetals = false;

  /* ------------------------------------------------------------------------
     Preparación inicial
     ------------------------------------------------------------------------ */
  if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
  }
  window.scrollTo(0, 0);

  main.inert = true;
  main.setAttribute("aria-hidden", "true");
  chapterNav.inert = true;
  chapterNav.setAttribute("aria-hidden", "true");
  soundButton.inert = true;
  soundButton.setAttribute("aria-hidden", "true");

  /* ------------------------------------------------------------------------
     Pantalla de bienvenida
     ------------------------------------------------------------------------ */
  function enterWorld() {
    if (hasEntered) return;
    hasEntered = true;

    enterButton.disabled = true;
    body.classList.add("is-entered");

    window.setTimeout(() => {
      body.classList.remove("is-locked");
      main.inert = false;
      main.removeAttribute("aria-hidden");
      main.setAttribute("tabindex", "-1");
      main.focus({ preventScroll: true });
    }, 650);

    window.setTimeout(() => {
      threshold.classList.add("is-done");
      threshold.setAttribute("aria-hidden", "true");
      threshold.inert = true;
      chapterNav.inert = false;
      chapterNav.removeAttribute("aria-hidden");
      soundButton.inert = false;
      soundButton.removeAttribute("aria-hidden");
    }, reduceMotion.matches ? 800 : 2350);

    window.setTimeout(() => {
      initReveals();
      initPoemReveal();
      initChapterNavigation();
      if (!reduceMotion.matches) {
        initPetals();
        initCursorGlow();
        initHeroParallax();
      }
      updateScrollUI();
    }, reduceMotion.matches ? 80 : 780);
  }

  enterButton.addEventListener("click", enterWorld);

  /* ------------------------------------------------------------------------
     Revelados al hacer scroll
     ------------------------------------------------------------------------ */
  let revealObserver = null;

  function initReveals() {
    const reveals = $$(".reveal");
    if (!reveals.length) return;

    if (reduceMotion.matches || !("IntersectionObserver" in window)) {
      reveals.forEach((item) => item.classList.add("is-visible"));
      return;
    }

    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      });
    }, {
      threshold: 0.14,
      rootMargin: "0px 0px -7% 0px"
    });

    reveals.forEach((item) => revealObserver.observe(item));
  }

  let poemObserver = null;

  function initPoemReveal() {
    const poemCard = $("#poem-card");
    if (!poemCard) return;

    if (reduceMotion.matches || !("IntersectionObserver" in window)) {
      poemCard.classList.add("is-written");
      return;
    }

    poemObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        poemCard.classList.add("is-written");
        poemObserver.unobserve(poemCard);
      });
    }, {
      threshold: 0.22,
      rootMargin: "0px 0px -8% 0px"
    });

    poemObserver.observe(poemCard);
  }

  /* ------------------------------------------------------------------------
     Navegación de capítulos y barra de progreso
     ------------------------------------------------------------------------ */
  const navItems = $$(".chapter-nav__item");
  let chapterSections = [];

  function initChapterNavigation() {
    chapterSections = navItems.map((item) => {
      const section = document.getElementById(item.dataset.target);
      return section ? { item, section } : null;
    }).filter(Boolean);
  }

  function setActiveChapter(id) {
    navItems.forEach((item) => {
      const isActive = item.dataset.target === id;
      item.classList.toggle("is-active", isActive);
      if (isActive) {
        item.setAttribute("aria-current", "location");
      } else {
        item.removeAttribute("aria-current");
      }
    });
  }

  function updateActiveChapter() {
    if (!chapterSections.length) return;

    const marker = window.scrollY + window.innerHeight * 0.38;
    let current = chapterSections[0];

    chapterSections.forEach((chapter) => {
      const top = chapter.section.getBoundingClientRect().top + window.scrollY;
      if (top <= marker) current = chapter;
    });

    setActiveChapter(current.item.dataset.target);
  }

  function updateProgress() {
    if (!progressBar) return;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
    progressBar.style.transform = `scaleX(${clamp(progress, 0, 1)})`;
  }

  let scrollTicking = false;

  function updateScrollUI() {
    updateProgress();
    updateActiveChapter();
  }

  window.addEventListener("scroll", () => {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(() => {
      updateScrollUI();
      scrollTicking = false;
    });
  }, { passive: true });

  window.addEventListener("resize", () => {
    updateScrollUI();
  }, { passive: true });

  /* ------------------------------------------------------------------------
     Pétalos y polvo dorado
     ------------------------------------------------------------------------ */
  function initPetals() {
    if (hasStartedPetals) return;
    hasStartedPetals = true;

    const canvas = $("#petal-canvas");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const density = clamp(Number(CONFIG.petalDensity) || 1, 0.3, 2);
    const colors = [
      ["#7f1928", "#a83242"],
      ["#5f0e19", "#8d2230"],
      ["#39080f", "#701320"],
      ["#a52d3d", "#c24856"],
      ["#240509", "#53101a"]
    ];

    let width = 0;
    let height = 0;
    let dpr = 1;
    let petals = [];
    let dust = [];
    let animationFrame = 0;
    let lastTime = performance.now();

    class Petal {
      constructor(initial = false) {
        this.reset(initial);
      }

      reset(initial = false) {
        const palette = colors[Math.floor(Math.random() * colors.length)];
        this.x = random(-40, width + 40);
        this.y = initial ? random(-height * 0.25, height) : random(-140, -25);
        this.size = random(5, 13) * (width < 640 ? 0.84 : 1);
        this.speed = random(12, 38);
        this.sway = random(5, 24);
        this.phase = random(0, Math.PI * 2);
        this.phaseSpeed = random(0.18, 0.52);
        this.rotation = random(0, Math.PI * 2);
        this.rotationSpeed = random(-0.55, 0.55);
        this.alpha = random(0.2, 0.56);
        this.depth = random(0.68, 1.12);
        this.color = palette[1];
        this.edge = palette[0];
      }

      update(dt, time) {
        this.phase += this.phaseSpeed * dt;
        this.y += this.speed * dt * this.depth;
        this.x += Math.sin(this.phase + time * 0.0002) * this.sway * dt;
        this.rotation += this.rotationSpeed * dt;

        if (this.y > height + 70 || this.x < -100 || this.x > width + 100) {
          this.reset(false);
        }
      }

      draw() {
        const w = this.size * this.depth;
        const h = w * 1.38;

        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.globalAlpha = this.alpha;
        ctx.shadowColor = "rgba(0, 0, 0, .48)";
        ctx.shadowBlur = 5 * this.depth;
        ctx.shadowOffsetY = 2;

        ctx.beginPath();
        ctx.moveTo(0, -h * 0.5);
        ctx.bezierCurveTo(w * 0.72, -h * 0.28, w * 0.64, h * 0.32, 0, h * 0.5);
        ctx.bezierCurveTo(-w * 0.64, h * 0.32, -w * 0.72, -h * 0.28, 0, -h * 0.5);
        ctx.closePath();
        ctx.fillStyle = this.color;
        ctx.fill();

        ctx.shadowColor = "transparent";
        ctx.strokeStyle = "rgba(231, 169, 158, .13)";
        ctx.lineWidth = 0.65;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, -h * 0.34);
        ctx.quadraticCurveTo(-w * 0.12, 0, 0, h * 0.28);
        ctx.strokeStyle = "rgba(244, 192, 177, .15)";
        ctx.lineWidth = 0.5;
        ctx.stroke();

        ctx.restore();
      }
    }

    class Dust {
      constructor(initial = false) {
        this.x = random(0, width);
        this.y = initial ? random(0, height) : height + random(0, 100);
        this.size = random(0.35, 1.25);
        this.speed = random(4, 13);
        this.drift = random(-4, 4);
        this.phase = random(0, Math.PI * 2);
        this.alpha = random(0.08, 0.34);
      }

      update(dt) {
        this.y -= this.speed * dt;
        this.x += this.drift * dt;
        this.phase += dt * 0.7;
        if (this.y < -20) {
          this.x = random(0, width);
          this.y = height + random(0, 100);
          this.alpha = random(0.08, 0.34);
        }
      }

      draw(time) {
        const twinkle = 0.65 + Math.sin(this.phase + time * 0.001) * 0.35;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(224, 200, 150, ${this.alpha * twinkle})`;
        ctx.fill();
      }
    }

    function spawn() {
      const base = width < 600 ? 15 : width < 1100 ? 23 : 31;
      const count = Math.round(base * density);
      const dustCount = width < 600 ? 10 : 18;

      petals = Array.from({ length: count }, () => new Petal(true));
      dust = Array.from({ length: dustCount }, () => new Dust(true));
    }

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      spawn();
    }

    function draw(time) {
      const dt = Math.min((time - lastTime) / 1000, 0.05);
      lastTime = time;

      ctx.clearRect(0, 0, width, height);

      dust.forEach((particle) => {
        particle.update(dt);
        particle.draw(time);
      });

      petals.forEach((petal) => {
        petal.update(dt, time);
        petal.draw();
      });

      animationFrame = window.requestAnimationFrame(draw);
    }

    function stop() {
      window.cancelAnimationFrame(animationFrame);
      ctx.clearRect(0, 0, width, height);
    }

    resize();
    animationFrame = window.requestAnimationFrame((time) => {
      lastTime = time;
      draw(time);
    });

    let resizeTimer = 0;
    window.addEventListener("resize", () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 180);
    }, { passive: true });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        stop();
      } else if (!animationFrame || !document.hidden) {
        lastTime = performance.now();
        cancelAnimationFrame(animationFrame);
        animationFrame = requestAnimationFrame((time) => {
          lastTime = time;
          draw(time);
        });
      }
    });
  }

  /* ------------------------------------------------------------------------
     Luz que sigue al cursor
     ------------------------------------------------------------------------ */
  function initCursorGlow() {
    if (!finePointer.matches) return;

    const glow = $("#cursor-glow");
    if (!glow) return;

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;
    let visible = false;

    window.addEventListener("pointermove", (event) => {
      if (event.pointerType === "touch") return;
      targetX = event.clientX;
      targetY = event.clientY;

      if (!visible) {
        visible = true;
        glow.classList.add("is-visible");
      }
    }, { passive: true });

    document.addEventListener("mouseleave", () => {
      visible = false;
      glow.classList.remove("is-visible");
    });

    function follow() {
      currentX += (targetX - currentX) * 0.11;
      currentY += (targetY - currentY) * 0.11;
      glow.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;
      window.requestAnimationFrame(follow);
    }

    follow();
  }

  /* ------------------------------------------------------------------------
     Paralaje suave de la rosa principal
     ------------------------------------------------------------------------ */
  function initHeroParallax() {
    if (!finePointer.matches) return;

    const hero = $(".hero");
    const stage = $(".hero__rose-stage");
    const caption = $(".hero__visual-caption");
    if (!hero || !stage) return;

    let frame = 0;
    let pointerX = 0;
    let pointerY = 0;

    hero.addEventListener("pointermove", (event) => {
      const rect = hero.getBoundingClientRect();
      pointerX = (event.clientX - rect.left) / rect.width - 0.5;
      pointerY = (event.clientY - rect.top) / rect.height - 0.5;

      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        stage.style.transform = `translate3d(${pointerX * 12}px, ${pointerY * 10}px, 0) rotate(${pointerX * 1.1}deg)`;
        if (caption) {
          caption.style.transform = `translate3d(${pointerX * -5}px, ${pointerY * -4}px, 0)`;
        }
        frame = 0;
      });
    }, { passive: true });

    hero.addEventListener("pointerleave", () => {
      stage.style.transition = "transform .9s cubic-bezier(.22,1,.36,1)";
      stage.style.transform = "translate3d(0, 0, 0) rotate(0deg)";
      if (caption) {
        caption.style.transition = "transform .9s cubic-bezier(.22,1,.36,1)";
        caption.style.transform = "translate3d(0, 0, 0)";
      }
      window.setTimeout(() => {
        stage.style.transition = "";
        if (caption) caption.style.transition = "";
      }, 950);
    });
  }

  /* ------------------------------------------------------------------------
     Música ambiental generativa (sin archivos externos)
     ------------------------------------------------------------------------ */
  class AmbientMusic {
    constructor(volume) {
      this.volume = clamp(Number(volume) || 0.55, 0.15, 1) * 0.48;
      this.context = null;
      this.master = null;
      this.reverb = null;
      this.delay = null;
      this.chimeTimer = null;
      this.suspendTimer = null;
      this.active = false;
      this.supported = Boolean(window.AudioContext || window.webkitAudioContext);
    }

    createContext() {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return false;

      const context = new AudioContextClass();
      const master = context.createGain();
      const reverb = context.createConvolver();
      const delay = context.createDelay(3);
      const feedback = context.createGain();
      const reverbReturn = context.createGain();
      const delayReturn = context.createGain();
      const padFilter = context.createBiquadFilter();
      const padBus = context.createGain();
      const noiseBus = context.createGain();

      master.gain.value = 0;
      master.connect(context.destination);

      reverb.buffer = this.createImpulse(context, 4.2, 2.4);
      reverbReturn.gain.value = 0.34;
      reverb.connect(reverbReturn);
      reverbReturn.connect(master);

      delay.delayTime.value = 0.68;
      feedback.gain.value = 0.28;
      delayReturn.gain.value = 0.25;
      delay.connect(feedback);
      feedback.connect(delay);
      delay.connect(delayReturn);
      delayReturn.connect(master);

      padFilter.type = "lowpass";
      padFilter.frequency.value = 390;
      padFilter.Q.value = 0.75;
      padFilter.connect(padBus);
      padBus.gain.value = 0.5;
      padBus.connect(master);
      padBus.connect(reverb);
      padBus.connect(delay);

      noiseBus.gain.value = 0.14;
      noiseBus.connect(master);
      noiseBus.connect(reverb);

      this.context = context;
      this.master = master;
      this.reverb = reverb;
      this.delay = delay;

      this.createPad(context, padFilter);
      this.createRain(context, noiseBus);

      return true;
    }

    createImpulse(context, duration, decay) {
      const rate = context.sampleRate;
      const length = Math.floor(rate * duration);
      const impulse = context.createBuffer(2, length, rate);

      for (let channel = 0; channel < 2; channel += 1) {
        const data = impulse.getChannelData(channel);
        for (let i = 0; i < length; i += 1) {
          const envelope = Math.pow(1 - i / length, decay);
          data[i] = (Math.random() * 2 - 1) * envelope * 0.55;
        }
      }

      return impulse;
    }

    createPad(context, destination) {
      const voices = [
        { frequency: 55.00, type: "sine", gain: 0.04, detune: -4 },
        { frequency: 82.41, type: "triangle", gain: 0.018, detune: 3 },
        { frequency: 110.00, type: "sine", gain: 0.022, detune: -2 },
        { frequency: 164.81, type: "sine", gain: 0.009, detune: 5 },
        { frequency: 220.00, type: "triangle", gain: 0.0055, detune: -6 }
      ];

      voices.forEach((voice) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = voice.type;
        oscillator.frequency.value = voice.frequency;
        oscillator.detune.value = voice.detune;
        gain.gain.value = voice.gain;
        oscillator.connect(gain);
        gain.connect(destination);
        oscillator.start();

        const drift = context.createOscillator();
        const driftDepth = context.createGain();
        drift.frequency.value = random(0.018, 0.052);
        driftDepth.gain.value = random(0.002, 0.005);
        drift.connect(driftDepth);
        driftDepth.connect(gain.gain);
        drift.start();
      });

      const lfo = context.createOscillator();
      const lfoDepth = context.createGain();
      lfo.frequency.value = 0.035;
      lfoDepth.gain.value = 110;
      lfo.connect(lfoDepth);
      lfoDepth.connect(destination.frequency);
      lfo.start();
    }

    createRain(context, destination) {
      const seconds = 4;
      const buffer = context.createBuffer(1, context.sampleRate * seconds, context.sampleRate);
      const data = buffer.getChannelData(0);

      for (let i = 0; i < data.length; i += 1) {
        data[i] = Math.random() * 2 - 1;
      }

      const source = context.createBufferSource();
      const highpass = context.createBiquadFilter();
      const lowpass = context.createBiquadFilter();
      const gain = context.createGain();

      source.buffer = buffer;
      source.loop = true;
      highpass.type = "highpass";
      highpass.frequency.value = 650;
      lowpass.type = "lowpass";
      lowpass.frequency.value = 3400;
      gain.gain.value = 0.018;

      source.connect(highpass);
      highpass.connect(lowpass);
      lowpass.connect(gain);
      gain.connect(destination);
      source.start();
    }

    playChime() {
      if (!this.active || !this.context) return;

      const context = this.context;
      const notes = [220.00, 261.63, 329.63, 392.00, 440.00, 523.25, 659.25];
      const frequency = notes[Math.floor(Math.random() * notes.length)];
      const start = context.currentTime + 0.04;

      const oscillator = context.createOscillator();
      const overtone = context.createOscillator();
      const gain = context.createGain();
      const overtoneGain = context.createGain();
      const panner = typeof context.createStereoPanner === "function" ? context.createStereoPanner() : null;

      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      overtone.type = "sine";
      overtone.frequency.value = frequency * 2.005;
      overtoneGain.gain.value = 0.16;

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.026, start + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + random(5.5, 8.5));

      oscillator.connect(gain);
      overtone.connect(overtoneGain);
      overtoneGain.connect(gain);

      if (panner) {
        panner.pan.value = random(-0.65, 0.65);
        gain.connect(panner);
        panner.connect(this.master);
        panner.connect(this.reverb);
        panner.connect(this.delay);
      } else {
        gain.connect(this.master);
        gain.connect(this.reverb);
        gain.connect(this.delay);
      }

      oscillator.start(start);
      overtone.start(start);
      oscillator.stop(start + 9);
      overtone.stop(start + 9);
    }

    startChimes() {
      this.stopChimes();
      this.chimeTimer = window.setInterval(() => {
        if (this.active && !document.hidden && Math.random() > 0.24) {
          this.playChime();
        }
      }, 8200);
    }

    stopChimes() {
      if (!this.chimeTimer) return;
      window.clearInterval(this.chimeTimer);
      this.chimeTimer = null;
    }

    async start() {
      if (!this.supported) return false;

      if (!this.context && !this.createContext()) {
        return false;
      }

      window.clearTimeout(this.suspendTimer);
      this.active = true;

      if (this.context.state === "suspended") {
        await this.context.resume();
      }

      const now = this.context.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setValueAtTime(Math.max(this.master.gain.value, 0.0001), now);
      this.master.gain.exponentialRampToValueAtTime(this.volume, now + 3.2);

      this.startChimes();
      window.setTimeout(() => {
        if (this.active) this.playChime();
      }, 1300);

      return true;
    }

    stop() {
      if (!this.context) return false;

      this.active = false;
      this.stopChimes();

      const now = this.context.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setValueAtTime(Math.max(this.master.gain.value, 0.0001), now);
      this.master.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);

      this.suspendTimer = window.setTimeout(() => {
        if (!this.active && this.context && this.context.state === "running") {
          this.context.suspend().catch(() => {});
        }
      }, 1700);

      return false;
    }

    async toggle() {
      if (!this.context) {
        return this.start();
      }
      if (this.active) {
        return this.stop();
      }
      return this.start();
    }
  }

  const music = new AmbientMusic(CONFIG.musicVolume);

  function updateSoundButton(isPlaying) {
    soundButton.setAttribute("aria-pressed", String(isPlaying));
    soundButton.setAttribute("aria-label", isPlaying ? "Desactivar música ambiental" : "Activar música ambiental");
    if (soundLabel) soundLabel.textContent = isPlaying ? "Silencio" : "Música";
  }

  if (!music.supported) {
    soundButton.disabled = true;
    soundButton.setAttribute("aria-label", "Este navegador no admite música ambiental");
  } else {
    soundButton.addEventListener("click", async () => {
      soundButton.disabled = true;
      try {
        const isPlaying = await music.toggle();
        updateSoundButton(Boolean(isPlaying));
      } catch (error) {
        updateSoundButton(false);
      } finally {
        soundButton.disabled = false;
      }
    });
  }

})();
