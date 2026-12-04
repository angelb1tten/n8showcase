(() => {
  const cfg = window.GALLERY || {};
  const photos = cfg.photos || [];
  const PER_PAGE = 8;

  const $ = (id) => document.getElementById(id);
  const track = $("track"), dots = $("dots"), screen = $("screen");
  const viewer = $("viewer"), viewerImg = $("viewerImg");
  const menu = $("menu"), skLeft = $("skLeft"), skRight = $("skRight"), skMid = $("skMid");

  let page = 0, current = -1, slideshow = null;
  const pageCount = Math.max(1, Math.ceil(photos.length / PER_PAGE));

  /* ---------- Build grid pages ---------- */
  for (let p = 0; p < pageCount; p++) {
    const el = document.createElement("div");
    el.className = "page";
    for (let i = 0; i < PER_PAGE; i++) {
      const idx = p * PER_PAGE + i;
      const ph = photos[idx];
      const b = document.createElement("button");
      // no photos at all → grey placeholders; last page → invisible spacers keep the layout
      b.className = "thumb" + (ph ? "" : photos.length ? " empty spacer" : " empty");
      if (ph) {
        const img = document.createElement("img");
        img.src = ph.src; img.alt = ph.caption || ""; img.loading = "lazy";
        b.appendChild(img);
        b.title = ph.caption || "";
        b.onclick = () => openViewer(idx);
      } else {
        b.tabIndex = -1;
        b.setAttribute("aria-label", "Empty slot");
      }
      el.appendChild(b);
    }
    track.appendChild(el);

    const d = document.createElement("button");
    d.className = "dot";
    d.setAttribute("aria-label", "Page " + (p + 1));
    d.onclick = () => goPage(p);
    dots.appendChild(d);
  }
  // N8 home screen always showed 3 dots — pad if fewer pages
  for (let p = pageCount; p < 3; p++) {
    const d = document.createElement("span");
    d.className = "dot"; d.style.cursor = "default";
    dots.appendChild(d);
  }

  function goPage(p) {
    page = Math.max(0, Math.min(pageCount - 1, p));
    track.style.transform = `translateX(-${page * 100}%)`;
    [...dots.children].forEach((d, i) => d.classList.toggle("on", i === page));
  }
  goPage(0);

  /* ---------- Softkeys ---------- */
  function setSoftkeys() {
    closeMenu();
    if (current >= 0) {
      skRight.textContent = "Back";
      skRight.removeAttribute("data-hidden");
      dots.hidden = true;
      skMid.dataset.text = `${current + 1} / ${photos.length}`;
      skMid.firstChild.nodeType === 3 ? (skMid.firstChild.textContent = skMid.dataset.text)
        : skMid.insertBefore(document.createTextNode(skMid.dataset.text), dots);
    } else {
      skRight.textContent = "Call";
      if (!cfg.contact) skRight.setAttribute("data-hidden", "");
      dots.hidden = false;
      if (skMid.firstChild.nodeType === 3) skMid.firstChild.remove();
    }
  }
  setSoftkeys();

  skRight.onclick = () => {
    if (current >= 0) return closeViewer();
    if (cfg.contact) window.open(cfg.contact, "_blank", "noopener");
  };
  skLeft.onclick = (e) => { e.stopPropagation(); menu.hidden ? openMenu() : closeMenu(); };

  /* ---------- Options menu ---------- */
  function openMenu() {
    const items = current >= 0
      ? [["Full screen", openLightbox], [slideshow ? "Stop slideshow" : "Slideshow", toggleSlideshow], ["About", openAbout]]
      : [["Slideshow", toggleSlideshow], ["About", openAbout]];
    menu.innerHTML = "";
    items.forEach(([label, fn]) => {
      const li = document.createElement("li");
      const b = document.createElement("button");
      b.textContent = label;
      b.onclick = () => { closeMenu(); fn(); };
      li.appendChild(b); menu.appendChild(li);
    });
    menu.hidden = false;
    skLeft.textContent = "Cancel";
    menu.querySelector("button").focus();
  }
  function closeMenu() { menu.hidden = true; skLeft.textContent = "Options"; }
  document.addEventListener("click", (e) => { if (!menu.hidden && !menu.contains(e.target)) closeMenu(); });

  /* ---------- Viewer ---------- */
  function openViewer(i) {
    if (!photos.length) return;
    current = (i + photos.length) % photos.length;
    const ph = photos[current];
    viewerImg.src = ph.src;
    viewerImg.alt = ph.caption || "";
    $("viewerCaption").textContent = ph.caption || "";
    $("viewerCount").textContent = [ph.place, ph.date].filter(Boolean).join(" · ");
    viewer.hidden = false;
    goPage(Math.floor(current / PER_PAGE));
    setSoftkeys();
  }
  function closeViewer() {
    stopSlideshow();
    viewer.hidden = true; current = -1; setSoftkeys();
  }
  $("prevBtn").onclick = () => openViewer(current - 1);
  $("nextBtn").onclick = () => openViewer(current + 1);

  function toggleSlideshow() { slideshow ? stopSlideshow() : startSlideshow(); }
  function startSlideshow() {
    if (!photos.length) return;
    if (current < 0) openViewer(0);
    slideshow = setInterval(() => openViewer(current + 1), 3000);
  }
  function stopSlideshow() { clearInterval(slideshow); slideshow = null; }

  /* ---------- Lightbox / About ---------- */
  const lightbox = $("lightbox");
  function openLightbox() {
    if (current < 0) return;
    const ph = photos[current];
    $("lightboxImg").src = ph.src;
    $("lightboxInfo").textContent = [ph.caption, ph.place, ph.date].filter(Boolean).join("  ·  ");
    lightbox.hidden = false;
  }
  lightbox.onclick = () => (lightbox.hidden = true);

  const about = $("about");
  function openAbout() {
    $("aboutText").textContent = cfg.about || "My Nokia N8 photo gallery.";
    about.hidden = false; $("aboutClose").focus();
  }
  $("aboutClose").onclick = () => (about.hidden = true);

  /* ---------- Swipe, wheel, keyboard ---------- */
  let sx = null;
  screen.addEventListener("pointerdown", (e) => { sx = e.clientX; });
  screen.addEventListener("pointerup", (e) => {
    if (sx === null) return;
    const dx = e.clientX - sx; sx = null;
    if (Math.abs(dx) < 40) return;
    const dir = dx < 0 ? 1 : -1;
    current >= 0 ? openViewer(current + dir) : goPage(page + dir);
  });
  let wheelLock = false;
  screen.addEventListener("wheel", (e) => {
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : 0;
    if (!d || wheelLock || current >= 0) return;
    e.preventDefault(); wheelLock = true;
    goPage(page + (d > 0 ? 1 : -1));
    setTimeout(() => (wheelLock = false), 500);
  }, { passive: false });

  document.addEventListener("keydown", (e) => {
    if (!lightbox.hidden || !about.hidden) {
      if (e.key === "Escape") { lightbox.hidden = true; about.hidden = true; }
      return;
    }
    if (e.key === "ArrowRight") current >= 0 ? openViewer(current + 1) : goPage(page + 1);
    else if (e.key === "ArrowLeft") current >= 0 ? openViewer(current - 1) : goPage(page - 1);
    else if (e.key === "Escape") !menu.hidden ? closeMenu() : current >= 0 && closeViewer();
  });

  /* ---------- Grass along the bottom ---------- */
  const grass = $("grass");
  const greens = ["#3f7d1f", "#4f9426", "#5ea52a", "#6fb534", "#357018", "#86c447"];
  let svg = "";
  for (let i = 0; i < 520; i++) {
    const x = Math.random() * 1200, h = 50 + Math.random() * 110, w = 3 + Math.random() * 5;
    const bend = (Math.random() - 0.5) * 40;
    svg += `<path d="M${x - w} 160 Q${x + bend / 2} ${160 - h / 2} ${x + bend} ${160 - h} Q${x + bend / 2 + 1} ${160 - h / 2} ${x + w} 160Z" fill="${greens[i % greens.length]}"/>`;
  }
  grass.innerHTML = svg;
})();
