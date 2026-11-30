// ============================================================
// PRISM UP — Ambiance de Noël (chargée seulement pendant la période,
// voir THEMES_SAISON dans js/main.js). Aperçu : ?theme=noel
//   1. neige en profondeur (petits flocons au loin, gros flocons flous devant)
//   2. lumières floues derrière le titre de l'accueil
//   3. fine guirlande lumineuse sous l'en-tête
//   4. bandeau de la Fête de Noël sur l'accueil (tiré des événements)
// Les couleurs prune et or sont dans css/style.css (.theme-noel).
// ============================================================

(function () {
  const reduit = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clair = () => document.documentElement.dataset.theme === "light";
  const hasard = (a, b) => a + Math.random() * (b - a);

  // ─── Logo de Noël (bonnet et nœud) en haut de page et sur l'accueil ───
  const LOGO_NOEL = "images/noel/logo-noel.png";
  document.querySelectorAll(".brand img, .hero-visual img").forEach(img => {
    img.src = LOGO_NOEL;
    img.alt = img.closest(".hero-visual") ? "Logo Prism Up de Noël" : "";
    img.classList.add("logo-noel");
  });

  // ─── Guirlande sous l'en-tête ───
  const entete = document.querySelector(".site-header");
  if (entete && !entete.querySelector(".guirlande")) {
    const guirlande = document.createElement("div");
    guirlande.className = "guirlande";
    guirlande.setAttribute("aria-hidden", "true");
    entete.append(guirlande);
    const couleurs = ["#f2c46d", "#fff1d6", "#e7a3c6", "#ffd9a8", "#f2c46d"];
    const dessiner = () => {
      const largeur = guirlande.clientWidth;
      const pas = largeur < 600 ? 30 : 38;          // une ampoule tous les ~35 px
      const n = Math.max(6, Math.round(largeur / pas));
      const creux = 6;                               // le fil pend légèrement entre deux attaches
      let chemin = "M0 1";
      for (let i = 0; i < n; i++) {
        const x0 = i * pas, x1 = x0 + pas;
        chemin += ` Q${x0 + pas / 2} ${1 + creux * 2} ${x1} 1`;
      }
      const ampoules = Array.from({ length: n }, (_, i) => {
        const x = i * pas + pas / 2;
        return `<span style="left:${x}px;top:${creux + 1}px;--c:${couleurs[i % couleurs.length]};animation-delay:${hasard(-5, 0).toFixed(2)}s;animation-duration:${hasard(2.6, 5).toFixed(2)}s"></span>`;
      }).join("");
      guirlande.innerHTML = `<svg width="${largeur}" height="16" viewBox="0 0 ${largeur} 16" preserveAspectRatio="none"><path d="${chemin}" fill="none" stroke="currentColor" stroke-width="1"/></svg>${ampoules}`;
    };
    dessiner();
    let attente;
    addEventListener("resize", () => { clearTimeout(attente); attente = setTimeout(dessiner, 150); });
  }

  // ─── Lumières floues derrière le titre (accueil) ───
  const hero = document.querySelector(".hero");
  if (hero && !hero.querySelector(".bokeh")) {
    const bokeh = document.createElement("div");
    bokeh.className = "bokeh";
    bokeh.setAttribute("aria-hidden", "true");
    const teintes = ["242, 196, 109", "255, 225, 190", "196, 64, 127", "242, 196, 109", "132, 15, 82"];
    bokeh.innerHTML = Array.from({ length: 11 }, (_, i) => {
      const t = hasard(40, 150);
      return `<span style="left:${hasard(-5, 95).toFixed(1)}%;top:${hasard(-10, 85).toFixed(1)}%;width:${t}px;height:${t}px;--t:${teintes[i % teintes.length]};animation-delay:${hasard(-8, 0).toFixed(2)}s;animation-duration:${hasard(6, 11).toFixed(2)}s"></span>`;
    }).join("");
    hero.prepend(bokeh);
  }

  // ─── Bandeau de la Fête de Noël (accueil) ───
  const zone = document.getElementById("bandeau-saison");
  if (zone && typeof chargerDonnees === "function") {
    chargerDonnees().then(() => {
      const ev = evenementsAVenir().find(e => /no[eë]l/i.test(e.titre));
      if (!ev) return;
      const gratuit = (ev.tarifs || []).some(t => /gratuit/i.test(t.prix)) ? " · Entrée gratuite" : "";
      zone.innerHTML = `
        <a class="season-banner noel-bandeau" href="evenements.html#${slug(ev)}">
          <span class="noel-texte"><strong>${ev.titre}<span class="noel-compte">${texteCompteRebours(ev.date, ev.date_fin)}</span></strong><span class="muted">${periode(ev, false)}${ev.heure ? " · " + ev.heure.toLowerCase() : ""}${gratuit}</span></span>
          <span class="chev">→</span>
        </a>`;
    }).catch(() => {});
  }

  // ─── Le sapin du lutin (à partir du 1er décembre) ───
  // Le lutin arrive avec le sapin la première fois qu'on vient dans la journée,
  // puis le sapin reste affiché, à l'étape du jour, sur toutes les pages.
  // Pour ajouter une étape décorée : une ligne dans ETAPES (date de début MM-JJ + image).
  const ETAPES = [
    { du: "12-01", image: "images/noel/sapin-etape-1.webp" }
  ];
  const ANIMATION = "images/noel/lutin-arrivee.webp";
  const DUREE_ANIMATION = 5300;
  (function sapin() {
    const d = new Date();
    const auj = String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    let apercu = false;
    try { apercu = new URLSearchParams(location.search).has("sapin") || sessionStorage.getItem("apercu-sapin") === "1";
          if (apercu) sessionStorage.setItem("apercu-sapin", "1"); } catch (e) {}
    const enDecembre = auj >= "12-01" || auj <= "01-02";
    if (!enDecembre && !apercu) return;
    const etape = [...ETAPES].reverse().find(e => auj >= e.du || auj <= "01-02") || ETAPES[0];

    // Téléphone : seulement sur l'accueil ; ordinateur : toutes les pages
    const mobile = matchMedia("(max-width: 760px)").matches;
    const accueil = document.body.dataset.page === "accueil";
    if (mobile && !accueil) return;

    const zone = document.createElement("div");
    zone.className = "sapin-lutin" + (mobile ? " sur-accueil" : "");
    zone.setAttribute("aria-hidden", "true");
    const img = document.createElement("img");
    img.alt = "";
    img.decoding = "async";
    zone.append(img);
    if (mobile) document.querySelector(".hero")?.append(zone); else document.body.append(zone);

    const cleJour = d.toISOString().slice(0, 10);
    let dejaVu = false;
    try { dejaVu = localStorage.getItem("sapin-vu") === cleJour; } catch (e) {}

    const afficherFixe = () => { img.src = etape.image; zone.classList.add("visible"); };
    if (dejaVu || reduit) { afficherFixe(); return; }

    // Première visite du jour : l'animation se joue une seule fois, chargée après la page
    const lancer = () => {
      const anim = new Image();
      anim.onload = () => {
        img.src = anim.src;
        zone.classList.add("visible");
        try { localStorage.setItem("sapin-vu", cleJour); } catch (e) {}
        setTimeout(() => { const fixe = new Image(); fixe.onload = () => { img.src = fixe.src; }; fixe.src = etape.image; }, DUREE_ANIMATION);
      };
      anim.onerror = afficherFixe;
      anim.src = ANIMATION + "?j=" + cleJour.replace(/-/g, "");
    };
    if (document.readyState === "complete") setTimeout(lancer, 400);
    else addEventListener("load", () => setTimeout(lancer, 400));
  })();

  // ─── Neige en profondeur ───
  if (reduit) return;
  const canvas = document.createElement("canvas");
  canvas.className = "neige";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);
  const ctx = canvas.getContext("2d");
  let l = 0, h = 0, loin = [], devant = [];

  const floconLoin = (partout) => {
    const p = Math.random();
    return { x: Math.random() * l, y: partout ? Math.random() * h : -6, r: 0.6 + p * 1.6, vy: 0.2 + p * 0.55,
             ph: Math.random() * 6.3, a: 0.25 + p * 0.5 };
  };
  // Gros flocon flou qui passe de temps en temps devant (comme près de l'objectif)
  const floconDevant = (premier) => ({ x: Math.random() * l, y: premier ? hasard(-h, h * 0.6) : hasard(-h * 1.5, -60),
                                       r: hasard(9, 20), vy: hasard(0.7, 1.3), ph: Math.random() * 6.3 });

  function taille() {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    l = innerWidth; h = innerHeight;
    canvas.width = l * ratio; canvas.height = h * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    loin = Array.from({ length: Math.round(Math.min(110, (l * h) / 11000)) }, () => floconLoin(true));
    devant = Array.from({ length: l < 760 ? 2 : 3 }, () => floconDevant(true));
  }

  let avant = performance.now();
  function anime(maintenant) {
    const dt = Math.min((maintenant - avant) / 16.7, 3);
    avant = maintenant;
    ctx.clearRect(0, 0, l, h);
    const blanc = clair() ? "150, 120, 165" : "255, 255, 255";
    for (const f of loin) {
      f.ph += 0.008 * dt; f.y += f.vy * dt; f.x += Math.sin(f.ph) * 0.35 * dt;
      if (f.y > h + 6) Object.assign(f, floconLoin(false));
      ctx.fillStyle = `rgba(${blanc}, ${clair() ? f.a * 0.6 : f.a})`;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill();
    }
    for (const f of devant) {
      f.ph += 0.006 * dt; f.y += f.vy * dt; f.x += Math.sin(f.ph) * 0.6 * dt;
      if (f.y > h + f.r * 2) Object.assign(f, floconDevant(false));
      const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
      g.addColorStop(0, `rgba(${blanc}, ${clair() ? 0.16 : 0.22})`);
      g.addColorStop(1, `rgba(${blanc}, 0)`);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill();
    }
    if (!document.hidden) requestAnimationFrame(anime);
  }
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) { avant = performance.now(); requestAnimationFrame(anime); }
  });
  addEventListener("resize", taille);
  taille();
  requestAnimationFrame(anime);
})();
