"use strict";
document.addEventListener("DOMContentLoaded", () => {
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mobile = window.matchMedia("(max-width: 540px)");
  const menu = $(".menu-toggle"), nav = $("#site-nav");
  const closeNavigation = () => {
    if (!menu || !nav) return;
    nav.classList.remove("open"); menu.setAttribute("aria-expanded", "false");
    menu.setAttribute("aria-label", "Open navigation");
  };
  if (menu && nav) {
    menu.addEventListener("click", () => {
      const open = menu.getAttribute("aria-expanded") !== "true";
      nav.classList.toggle("open", open); menu.setAttribute("aria-expanded", String(open));
      menu.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    });
    $$(".site-nav a").forEach(a => a.addEventListener("click", closeNavigation));
    document.addEventListener("keydown", event => { if (event.key === "Escape") closeNavigation(); });
  }
  // Preserve graceful rendering for an extracted patch without the existing logo.
  const logo = $(".hero-brand img");
  const hideBrokenLogo = () => { logo?.parentElement.classList.add("missing"); if(logo) logo.alt = ""; };
  if (logo) {
    logo.addEventListener("error", hideBrokenLogo);
    if (logo.complete && !logo.naturalWidth) hideBrokenLogo();
  }
  $$(".brand-mark img").forEach(img => {
    const mark = img.parentElement;
    let didFallback = false;
    const fallback = () => { if (didFallback || !mark) return; didFallback = true; img.hidden = true; mark.textContent = "✦"; };
    img.addEventListener("error", fallback);
    if (img.complete && !img.naturalWidth) fallback();
  });

  // The decorative video is silent and never automatically loads on mobile or with reduced motion.
  const hero = $("#hero-video"), motionButton = $("#motion-toggle");
  let motionWanted = !reduced.matches && !mobile.matches && !navigator.connection?.saveData;
  let heroVisible = true;
  function renderMotion() {
    if (!hero || !motionButton) return;
    if (motionWanted && heroVisible && !document.hidden) {
      if (!hero.src) hero.src = hero.dataset.src;
      hero.play().catch(() => { motionWanted = false; renderMotion(); });
    } else hero.pause();
    motionButton.textContent = motionWanted ? "Ⅱ  Pause motion" : "▶  Play motion";
    motionButton.setAttribute("aria-label", motionWanted ? "Pause background animation" : "Play background animation");
    motionButton.setAttribute("aria-pressed", String(!motionWanted));
  }
  if (hero && motionButton) {
    motionButton.addEventListener("click", () => { motionWanted = !motionWanted; renderMotion(); });
    document.addEventListener("visibilitychange", renderMotion);
    reduced.addEventListener?.("change", () => { if (reduced.matches) { motionWanted = false; renderMotion(); }});
    if ("IntersectionObserver" in window) new IntersectionObserver(entries => { heroVisible = entries[0].isIntersecting; renderMotion(); }, {threshold:.1}).observe(hero);
    renderMotion();
  }

  const foundry = {
    chassis: ["Make the silhouette yours.", "Browse chassis designs and experiment with the shape of your ship in the Foundry."],
    engines: ["Give your ship a new profile.", "Preview different engine parts and see how they change your ship's overall appearance."],
    paint: ["Make every detail yours.", "Choose primary and secondary colours, trim and other paint options as your design comes together."],
    modules: ["Build your loadout.", "Explore the Ship Workshop's module options and choose equipment to fit your style."]
  };
  const foundryVideo = $("#foundry-video");
  $$("[data-foundry]").forEach(button => button.addEventListener("click", () => {
    const key = button.dataset.foundry;
    if (!foundry[key] || !foundryVideo) return;
    $$("[data-foundry]").forEach(b => b.setAttribute("aria-pressed", String(b === button)));
    $("#foundry-title").textContent = foundry[key][0]; $("#foundry-desc").textContent = foundry[key][1];
    foundryVideo.pause(); foundryVideo.poster = "foundry-" + key + ".webp";
    foundryVideo.src = "foundry-" + key + ".mp4";
    foundryVideo.setAttribute("aria-label", button.textContent.trim() + " in-game footage");
    foundryVideo.load();
    if (!reduced.matches) foundryVideo.play().catch(() => {});
  }));
  const titans = {
    phases: ["Evolving threats", "Break through each phase of a Titan battle. Watch for changing patterns and use the telegraphs to find your next opening."],
    mines: ["Watch the warning zones", "Minefields use visible damage-radius warnings. Keep moving, find a safe opening and avoid the detonation."],
    anomalies: ["The battlefield changes", "Black holes, gravity disturbances and other anomalies can alter movement or combat conditions. Stay aware of your surroundings."]
  };
  $$("[data-titan]").forEach(button => button.addEventListener("click", () => {
    const data = titans[button.dataset.titan]; if(!data) return;
    $$("[data-titan]").forEach(b => b.setAttribute("aria-pressed", String(b === button)));
    $("#titan-title").textContent = data[0]; $("#titan-desc").textContent = data[1];
  }));

  const ambienceButtons = $$(".ambience-option");
  if (ambienceButtons.length) {
    const setAmbience = type => {
      if (!["nebula","aurora","void"].includes(type)) return;
      document.body.dataset.ambience = type;
      ambienceButtons.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.ambience === type)));
      try { localStorage.setItem("astrobeat-site-ambience", type); } catch {}
    };
    try { setAmbience(localStorage.getItem("astrobeat-site-ambience") || "nebula"); } catch {}
    ambienceButtons.forEach(button => button.addEventListener("click", () => setAmbience(button.dataset.ambience)));
  }
  // Real spectrum driven by the authored gameplay-audio sample, not synthetic music.
  const audio = $("#preview-audio"), spectrum = $("#spectrum");
  if(audio && spectrum) {
    const bars = Array.from({length:48},(_,i) => {
      const bar=document.createElement("i"); bar.style.height=(6+Math.abs(Math.sin(i*.58))*7)+"%"; spectrum.append(bar); return bar;
    });
    let context, analyser, values, frame;
    const resetBars = () => { cancelAnimationFrame(frame); bars.forEach((b,i) => b.style.height=(6+Math.abs(Math.sin(i*.58))*7)+"%"); };
    const draw = () => {
      if(audio.paused || audio.ended || !analyser) { resetBars(); return; }
      analyser.getByteFrequencyData(values);
      bars.forEach((b,i) => b.style.height=(5+Math.pow(values[Math.min(values.length-1, i*2)]/255,1.1)*90)+"%");
      frame = requestAnimationFrame(draw);
    };
    audio.addEventListener("play", async () => {
      if (reduced.matches) return;
      try {
        if (!context) {
          const AudioContext = window.AudioContext || window.webkitAudioContext; if (!AudioContext) return;
          context = new AudioContext();
          analyser = context.createAnalyser(); analyser.fftSize=256; analyser.smoothingTimeConstant=.78;
          context.createMediaElementSource(audio).connect(analyser); analyser.connect(context.destination);
          values = new Uint8Array(analyser.frequencyBinCount);
        }
        await context.resume(); cancelAnimationFrame(frame); draw();
      } catch { resetBars(); }
    });
    audio.addEventListener("pause",resetBars); audio.addEventListener("ended",resetBars);
  }
  // YouTube is contacted only after the visitor chooses to play a trailer.
  $$(".play[data-video]").forEach(button => button.addEventListener("click", () => {
    const id = button.dataset.video;
    if (!/^[A-Za-z0-9_-]{11}$/.test(id)) return;
    const slot = button.closest(".video-slot"); if(!slot) return;
    const iframe = document.createElement("iframe");
    iframe.title=button.dataset.title || "AstroBeat trailer";
    iframe.src="https://www.youtube-nocookie.com/embed/"+id+"?autoplay=1&rel=0";
    iframe.allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    iframe.allowFullscreen=true;
    iframe.referrerPolicy="strict-origin-when-cross-origin";
    slot.replaceChildren(iframe);
    iframe.focus();
  }));
  const lightbox = $("#lightbox"), fullImage = lightbox && $("img",lightbox), caption = $("#lightbox-title");
  if(lightbox && fullImage && typeof lightbox.showModal === "function") {
    let last;
    $$("[data-gallery]").forEach(link => link.addEventListener("click", event => {
      event.preventDefault(); last=link; fullImage.src=link.getAttribute("href"); fullImage.alt=link.dataset.gallery;
      if(caption)caption.textContent=link.dataset.gallery; lightbox.showModal();
    }));
    $(".close",lightbox)?.addEventListener("click",()=>lightbox.close());
    lightbox.addEventListener("click", e=>{if(e.target===lightbox)lightbox.close();});
    lightbox.addEventListener("close",()=>last?.focus());
  }
  // Subtle entry animations; the content remains visible if scripts are disabled.
  if(!reduced.matches && "IntersectionObserver" in window && typeof Element.prototype.animate === "function") {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if(entry.isIntersecting){entry.target.animate([{opacity:.65,transform:"translateY(10px)"},{opacity:1,transform:"translateY(0)"}],{duration:430,easing:"ease-out"}); observer.unobserve(entry.target);} });
    }, {threshold:.1});
    $$(".cinematic-home .section-intro, .cinematic-home .news-card").forEach(el=>observer.observe(el));
  }
});
