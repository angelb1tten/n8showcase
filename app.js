(() => {
  const cfg = window.GALLERY || {};
  const root = cfg.photos || [];
  const PER_PAGE = 8;

  const $ = (id) => document.getElementById(id);
  const track = $("track"), dots = $("dots"), screen = $("screen"), crumb = $("crumb");
  const viewer = $("viewer"), viewerImg = $("viewerImg");
  const menu = $("menu"), skLeft = $("skLeft"), skRight = $("skRight"), skMid = $("skMid");

  const isAlbum = (it) => it && Array.isArray(it.photos);

  // GitHub Pages is case-sensitive (photo.JPG ≠ photo.jpg) while your Mac isn't.
  // If an image fails to load, retry it with other extension spellings.
  const EXTS = [".jpg", ".JPG", ".jpeg", ".JPEG", ".png", ".PNG"];
  function setSrc(img, src) {
    const base = src.replace(/\.(jpe?g|png)$/i, "");
    const tries = [src, ...EXTS.map((e) => base + e).filter((s) => s !== src)];
    let i = 0;
    img.onerror = () => {
      if (++i < tries.length) img.src = tries[i];
      else { img.onerror = null; console.warn("Photo not found:", src); }
    };
    img.src = tries[0];
  }

  // Navigation state
  let album = null;        // the album currently open, or null for home
  let homePage = 0;        // page to return to when leaving an album
  let items = root;        // what the grid is showing
  let photoList = [];      // photos you can flip through in the viewer at this level
  let page = 0, pageCount = 1, current = -1, slideshow = null;

  /* ---------- Tiles ---------- */
  function makeTile(item) {
    const b = document.createElement("button");
    b.className = "thumb";
    let srcs = [];
    if (isAlbum(item)) {
      srcs = item.photos.map((p) => p.src);
      if (item.cover) srcs = [item.cover, ...srcs.filter((s) => s !== item.cover)];
      srcs = srcs.slice(0, 3);
      b.classList.add("album");
      b.title = `${item.title || "Album"} · ${item.photos.length} photos`;
      b.onclick = () => openAlbum(item);
    } else if (item) {
      srcs = [item.src];
      b.title = item.caption || "";
      b.onclick = () => openViewer(photoList.indexOf(item));
    } else {
      b.classList.add("empty"); b.tabIndex = -1;
    }
    const n = Math.max(1, srcs.length);
    b.dataset.stack = n;
    // Append back-to-front so card c0 ends up on top
    for (let i = n - 1; i >= 0; i--) {
      const c = document.createElement("span");
      c.className = "card c" + i;
      if (srcs[i]) {
        const img = document.createElement("img");
        setSrc(img, srcs[i]); img.alt = ""; img.loading = "lazy"; img.draggable = false;
        c.appendChild(img);
      }
      b.appendChild(c);
    }
    if (isAlbum(item)) {
      const badge = document.createElement("span");
      badge.className = "badge";
      badge.textContent = item.photos.length;
      b.appendChild(badge);
      const label = document.createElement("span");
      label.className = "label";
      label.textContent = item.title || "Album";
      b.appendChild(label);
    }
    return b;
  }

  /* ---------- Grid ---------- */
  function render(list, startPage = 0) {
    items = list;
    photoList = list.filter((it) => !isAlbum(it));
    pageCount = Math.max(1, Math.ceil(list.length / PER_PAGE));
    track.innerHTML = ""; dots.innerHTML = "";

    for (let p = 0; p < pageCount; p++) {
      const el = document.createElement("div");
      el.className = "page";
      for (let i = 0; i < PER_PAGE; i++) {
        const it = list[p * PER_PAGE + i];
        const t = makeTile(it);
        if (!it && list.length) t.classList.add("spacer"); // keeps the 4×2 layout on the last page
        el.appendChild(t);
      }
      track.appendChild(el);

      const d = document.createElement("button");
      d.className = "dot";
      d.setAttribute("aria-label", "Page " + (p + 1));
      d.onclick = () => goPage(p);
      dots.appendChild(d);
    }
    // The N8 home screen always showed 3 dots
    for (let p = pageCount; p < 3; p++) {
      const d = document.createElement("span");
      d.className = "dot"; d.style.cursor = "default";
      dots.appendChild(d);
    }

    track.style.transition = "none";
    goPage(startPage);
    track.offsetHeight; // apply position before re-enabling the slide animation
    track.style.transition = "";
    track.classList.remove("enter"); void track.offsetWidth; track.classList.add("enter");
  }

  function goPage(p) {
    page = Math.max(0, Math.min(pageCount - 1, p));
    track.style.transform = `translateX(-${page * 100}%)`;
    [...dots.children].forEach((d, i) => d.classList.toggle("on", i === page));
  }

  /* ---------- Albums ---------- */
  function openAlbum(a) {
    homePage = page;
    album = a;
    crumb.textContent = a.title || "Album";
    crumb.hidden = false;
    render(a.photos);
    setSoftkeys();
  }
  function closeAlbum() {
    album = null;
    crumb.hidden = true;
    render(root, homePage);
    setSoftkeys();
  }

  /* ---------- Softkeys ---------- */
  function setMid(text) {
    const t = skMid.firstChild && skMid.firstChild.nodeType === 3 ? skMid.firstChild : null;
    if (text) {
      dots.hidden = true;
      t ? (t.textContent = text) : skMid.insertBefore(document.createTextNode(text), dots);
    } else {
      dots.hidden = false;
      if (t) t.remove();
    }
  }
  function setSoftkeys() {
    closeMenu();
    skRight.removeAttribute("data-hidden");
    if (current >= 0) {
      skRight.textContent = "Back";
      setMid(`${current + 1} / ${photoList.length}`);
    } else if (album) {
      skRight.textContent = "Back";
      setMid("");
    } else {
      skRight.textContent = "Call";
      if (!cfg.contact) skRight.setAttribute("data-hidden", "");
      setMid("");
    }
  }

  skRight.onclick = () => {
    if (current >= 0) return closeViewer();
    if (album) return closeAlbum();
    if (cfg.contact) window.open(cfg.contact, "_blank", "noopener");
  };
  skLeft.onclick = (e) => { e.stopPropagation(); menu.hidden ? openMenu() : closeMenu(); };

  /* ---------- Options menu ---------- */
  function openMenu() {
    const list = [];
    if (current >= 0) list.push(["View full size", openLightbox]);
    list.push([document.body.classList.contains("fs") ? "Exit full screen" : "Full screen mode", toggleFs]);
    if (photoList.length) list.push([slideshow ? "Stop slideshow" : "Slideshow", toggleSlideshow]);
    if (album) list.push(["Back to home", () => { closeViewer(); closeAlbum(); }]);
    list.push(["About", openAbout]);

    menu.innerHTML = "";
    list.forEach(([label, fn]) => {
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
    if (!photoList.length || i < 0) return;
    current = (i + photoList.length) % photoList.length;
    const ph = photoList[current];
    setSrc(viewerImg, ph.src);
    viewerImg.alt = ph.caption || "";
    $("viewerCaption").textContent = ph.caption || "";
    $("viewerCount").textContent = [ph.place, ph.date].filter(Boolean).join(" · ");
    viewer.hidden = false;
    goPage(Math.floor(items.indexOf(ph) / PER_PAGE));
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
    if (!photoList.length) return;
    if (current < 0) openViewer(0);
    slideshow = setInterval(() => openViewer(current + 1), 3000);
  }
  function stopSlideshow() { clearInterval(slideshow); slideshow = null; }

  /* ---------- Full screen mode: the Nokia screen fills the whole display ---------- */
  function setFs(on) {
    document.body.classList.toggle("fs", on);
    try { localStorage.setItem("n8-fs", on ? "1" : ""); } catch (e) {}
    // Real browser full screen where supported (not on iPhone Safari — the CSS mode still works there)
    const el = document.documentElement;
    try {
      if (on && el.requestFullscreen && !document.fullscreenElement) el.requestFullscreen().catch(() => {});
      if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => {});
    } catch (e) {}
  }
  function toggleFs() { setFs(!document.body.classList.contains("fs")); }
  // Leaving browser full screen with Esc also leaves the mode
  document.addEventListener("fullscreenchange", () => {
    if (!document.fullscreenElement && document.body.classList.contains("fs")) setFs(false);
  });
  // Remember the choice, and allow linking straight to it with ?full
  try {
    if (localStorage.getItem("n8-fs") === "1" || new URLSearchParams(location.search).has("full"))
      document.body.classList.add("fs");
  } catch (e) {}

  /* ---------- Lightbox / About ---------- */
  const lightbox = $("lightbox");
  function openLightbox() {
    if (current < 0) return;
    const ph = photoList[current];
    setSrc($("lightboxImg"), ph.src);
    $("lightboxInfo").textContent = [ph.caption, ph.place, ph.date].filter(Boolean).join("  ·  ");
    lightbox.hidden = false;
  }
  lightbox.onclick = () => (lightbox.hidden = true);

  const about = $("about");
  function openAbout() {
    $("aboutText").innerHTML = cfg.about || "My Nokia N8 photo gallery.";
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
  // A swipe shouldn't also count as a click on the tile under the finger
  screen.addEventListener("click", (e) => {
    if (e.detail && Math.abs((e.clientX || 0) - (screen._downX || e.clientX)) > 40) e.stopPropagation();
  }, true);
  screen.addEventListener("pointerdown", (e) => { screen._downX = e.clientX; }, true);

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
    else if (e.key === "Escape") {
      if (!menu.hidden) closeMenu();
      else if (current >= 0) closeViewer();
      else if (album) closeAlbum();
    }
  });

  render(root);
  setSoftkeys();
})();
