/* Effets d'interface :
   1. boutons aimantés        (souris uniquement)
   2. halo qui suit le curseur + contours éclairés (souris uniquement)
   3. cartes qui s'inclinent en 3D (souris uniquement)
   4. apparition des sections au défilement (partout)
   5. menu du haut qui se rétrécit au défilement (partout)
   Tout est léger : un seul écouteur de souris, regroupé par image (requestAnimationFrame). */
(() => {
  const souris = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const HORS = ".vhs-salon, .sheet, .detail-panel, .modal, dialog";   // pas d'effet dans les fenêtres

  /* ─── 5. Menu du haut ─── */
  const entete = document.querySelector(".site-header");
  if (entete) {
    const maj = () => entete.classList.toggle("reduit", scrollY > 24);
    addEventListener("scroll", maj, { passive: true });
    maj();
  }

  /* ─── 4. Apparition au défilement ─── */
  const ENFANTS = ".grid > *, .ev-grid > *, .spotlight > *, .info-strip > *, .facts-row > *, .team > *, .atouts > *, .insta-row > *";
  const aReveler = () => {
    const main = document.querySelector("main");
    if (!main) return [];
    const blocs = [...main.children, ...main.querySelectorAll(".pellicule, .section, .vitrine")];
    return [...new Set(blocs)].filter(el =>
      !el.matches(".hero, .page-head, script, #bandeau-saison") && !el.classList.contains("reveal") && !el.closest(HORS));
  };
  const obs = "IntersectionObserver" in window && new IntersectionObserver(entrees => entrees.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target;
    el.querySelectorAll(ENFANTS).forEach((c, i) => c.style.setProperty("--i", Math.min(i, 8)));
    el.classList.add("vu");
    obs.unobserve(el);
    setTimeout(() => el.classList.add("fini"), 1400);   // libère la mise en page (plus de transform)
  }), { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
  const preparer = () => {
    if (!obs) return;
    aReveler().forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.height === 0) return;                 // pas encore rempli : on repassera
      el.classList.add("reveal");
      if (r.top < innerHeight * 0.92) { el.classList.add("vu", "fini"); return; }   // déjà à l'écran : rien ne saute
      obs.observe(el);
    });
  };
  // Le contenu arrive en plusieurs fois (données JSON, pellicule…) : on repasse quelques fois
  [0, 400, 1200, 2500].forEach(t => setTimeout(preparer, t));
  addEventListener("load", () => setTimeout(preparer, 300));

  if (!souris) return;

  /* ─── 2. Le halo ─── */
  const halo = document.createElement("div");
  halo.className = "curseur-halo";
  halo.setAttribute("aria-hidden", "true");
  document.body.appendChild(halo);

  const AIMANT = ".btn, .header-cta, .theme-toggle";
  const LUEUR = ".card, .poster-card, .ev-card, .list, .faq, .info-strip > div, .facts-row > div, .atouts > div, .agenda-row, .planning-replie > summary, .vitrine, .gc, .notice, .team > *";
  const INCLINE = ".card, .poster-card, .ev-card, .gc, .atouts > div, .facts-row > div, .info-strip > div";

  let cibles = { aimant: [], lueur: [] };
  const recenser = () => {
    cibles.aimant = [...document.querySelectorAll(AIMANT)].filter(el => !el.closest(HORS));
    cibles.lueur = [...document.querySelectorAll(LUEUR)].filter(el => !el.closest(HORS));
    cibles.lueur.forEach(el => el.classList.add("lueur"));
  };
  recenser();
  [600, 1500, 3000].forEach(t => setTimeout(recenser, t));
  new MutationObserver(() => { clearTimeout(recenser.t); recenser.t = setTimeout(recenser, 250); })
    .observe(document.querySelector("main") || document.body, { childList: true, subtree: true });

  let x = -999, y = -999, prevu = false, incline = null;
  addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse") return;
    x = e.clientX; y = e.clientY;
    if (!prevu) { prevu = true; requestAnimationFrame(image); }
  }, { passive: true });
  document.addEventListener("mouseleave", () => { x = y = -999; halo.style.opacity = 0; requestAnimationFrame(image); });

  const aimantes = new Set();
  function image() {
    prevu = false;
    const dehors = x < -100;

    // Halo
    if (!dehors) { halo.style.opacity = ""; halo.style.transform = `translate3d(${x}px, ${y}px, 0)`; }

    // 1. Aimant : attiré quand la souris passe à moins de 70 px
    cibles.aimant.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const dx = x - cx, dy = y - cy;
      const portee = Math.max(r.width, r.height) / 2 + 70;
      const d = Math.hypot(dx, dy);
      if (!dehors && d < portee) {
        const f = (1 - d / portee) * 0.35;
        el.style.transform = `translate3d(${(dx * f).toFixed(1)}px, ${(dy * f).toFixed(1)}px, 0)`;
        el.classList.add("aimante"); aimantes.add(el);
      } else if (aimantes.has(el)) {
        el.style.transform = ""; aimantes.delete(el);
        setTimeout(() => { if (!aimantes.has(el)) el.classList.remove("aimante"); }, 450);
      }
    });

    // 2. Contours éclairés près de la souris
    cibles.lueur.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > innerHeight + 200) return;
      const proche = !dehors && x > r.left - 220 && x < r.right + 220 && y > r.top - 220 && y < r.bottom + 220;
      if (proche) {
        el.style.setProperty("--mx", `${(x - r.left).toFixed(0)}px`);
        el.style.setProperty("--my", `${(y - r.top).toFixed(0)}px`);
      }
      el.classList.toggle("eclaire", proche);
    });

    // 3. Inclinaison de la carte survolée
    const sous = dehors ? null : document.elementFromPoint(x, y);
    const carte = sous && !sous.closest(HORS) ? sous.closest(INCLINE) : null;
    if (incline && incline !== carte) { incline.style.transform = ""; incline.classList.remove("inclinee"); }
    incline = carte;
    if (carte) {
      const r = carte.getBoundingClientRect();
      const px = (x - r.left) / r.width - 0.5, py = (y - r.top) / r.height - 0.5;
      const force = Math.min(7, 3600 / Math.max(r.width, r.height));   // les grandes cartes bougent moins
      carte.classList.add("inclinee");
      carte.style.transform = `perspective(900px) rotateX(${(-py * force).toFixed(2)}deg) rotateY(${(px * force).toFixed(2)}deg) translateY(-3px)`;
    }
  }
  addEventListener("scroll", () => { if (x > -100 && !prevu) { prevu = true; requestAnimationFrame(image); } }, { passive: true });
})();
