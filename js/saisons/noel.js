// ============================================================
// PRISM UP — Ambiance de Noël (chargée seulement pendant la période,
// voir THEMES_SAISON dans js/main.js). Aperçu : ?theme=noel
//   1. neige en profondeur (petits flocons au loin, gros flocons flous devant)
//   2. lumières floues derrière le titre de l'accueil
//   3. fine guirlande lumineuse sous l'en-tête
//   4. bandeau de la Fête de Noël sur l'accueil (tiré des événements)
// Les couleurs prune et or sont dans css/style.css (.theme-noel).
// Bandeau, lutin et neige s'activent ou se coupent dans l'admin (Saisons → Thèmes).
// ============================================================

(function () {
  // On attend les réglages de l'admin (data/themes.json, lus par js/main.js)
  const pret = (typeof REGLAGES_THEMES !== "undefined" && REGLAGES_THEMES) || Promise.resolve();
  pret.then(() => {
    const t = typeof THEME_ACTIF !== "undefined" ? THEME_ACTIF : { nom: "noel" };
    if (!t || t.nom !== "noel" || document.documentElement.dataset.noel) return;
    document.documentElement.dataset.noel = "1";
    noel(t.reglages || {}, t.au || "01-02");
  });

function noel(R, finTheme) {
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
  if (zone && R.bandeau !== false && typeof chargerDonnees === "function") {
    chargerDonnees().then(() => {
      const ev = evenementsAVenir().find(e => /no[eë]l/i.test(e.titre));
      if (!ev) return;
      const gratuit = (ev.tarifs || []).some(t => /gratuit/i.test(t.prix)) ? " · Entrée gratuite" : "";
      const infos = `<span class="muted">${periode(ev, false)}${ev.heure ? " · " + ev.heure.toLowerCase() : ""}${gratuit}</span>`;
      const urgence = texteFinReservation(ev);
      // Les derniers jours de réservation : un bouton pour réserver directement
      const repas = (ev.programme || []).find(m => /repas/i.test(m.texte));
      const prix = (ev.infos || []).map(i => i.texte.match(/(\d+ € adulte, \d+ € enfant)/)).find(Boolean);
      zone.innerHTML = urgence && ev.lien ? `
        <div class="season-banner noel-bandeau noel-resa">
          <a class="noel-texte" href="evenements.html#${slug(ev)}">
            <span class="noel-compte urgent">${urgence}</span>
            <strong class="noel-titre">Ton repas de Noël</strong>
            <span class="muted">${formaterDate(ev.date, { weekday: "long", day: "numeric", month: "long" })}${repas ? " à " + repas.heure : ""}${prix ? " · " + prix[1] : ""}</span>
          </a>
          <a class="noel-btn" href="${ev.lien}" target="_blank" rel="noopener">${ico("cadeau", 18)}<span>Réserver</span></a>
        </div>` : `
        <a class="season-banner noel-bandeau" href="evenements.html#${slug(ev)}">
          <span class="noel-texte"><strong>${ev.titre}<span class="noel-compte">${texteCompteRebours(ev.date, ev.date_fin)}</span></strong>${infos}</span>
          <span class="chev">→</span>
        </a>`;
    }).catch(() => {});
  }

  // ─── Le lutin et son sapin (à partir du 1er décembre) ───
  // Première visite du jour : toute l'histoire (il pose le sapin, le décore, met l'étoile,
  // apporte les cadeaux, puis s'assoit et lit). Ensuite, sur toutes les pages : le lutin qui lit, en boucle.
  // Les vidéos contiennent l'image à gauche et la transparence à droite (compatible iPhone).
  (function lutin() {
    const d = new Date();
    const auj = String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    let apercu = false;
    try { apercu = new URLSearchParams(location.search).has("sapin") || sessionStorage.getItem("apercu-sapin") === "1";
          if (apercu) sessionStorage.setItem("apercu-sapin", "1"); } catch (e) {}
    if (R.lutin === false) return;
    const des = typeof versMMJJ === "function" ? versMMJJ(R.lutin_des, "12-01") : "12-01";
    const enPeriode = des <= finTheme ? (auj >= des && auj <= finTheme) : (auj >= des || auj <= finTheme);
    if (!enPeriode && !apercu) return;
    const mobile = matchMedia("(max-width: 760px)").matches;
    if (mobile && document.body.dataset.page !== "accueil") return;   // téléphone : accueil seulement

    const zone = document.createElement("div");
    zone.className = "sapin-lutin";
    zone.setAttribute("aria-hidden", "true");
    document.body.append(zone);
    const fixe = () => { zone.innerHTML = '<img src="images/noel/lutin-fixe.webp" alt="">'; zone.classList.add("visible"); };
    if (reduit) { fixe(); return; }

    // L'histoire se joue à chaque arrivée sur le site (lien externe, favori, appli, ou retour
    // après 30 min d'absence) et quand on actualise la page, mais pas en changeant de page ni avec « retour ».
    const CLE = "lutin-derniere-page", PAUSE = 30 * 60 * 1000;
    let derniere = 0;
    try { derniere = +localStorage.getItem(CLE) || 0; localStorage.removeItem("sapin-vu"); localStorage.removeItem("lutin-histoire-vue"); } catch (e) {}
    const typeNav = (performance.getEntriesByType && performance.getEntriesByType("navigation")[0] || {}).type;
    let interne = false;
    try { interne = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch (e) {}
    const absent = Date.now() - derniere > PAUSE;
    const dejaVu = typeNav !== "reload" && !absent && (interne || typeNav === "back_forward");
    const noterPassage = () => { try { localStorage.setItem(CLE, String(Date.now())); } catch (e) {} };
    noterPassage();
    addEventListener("pagehide", noterPassage);
    document.addEventListener("visibilitychange", () => { if (document.hidden) noterPassage(); });

    // Safari sur Mac ne lance pas la vidéo recomposée : on lui donne l'histoire en image animée
    const ua = navigator.userAgent;
    const safariMac = /Safari/.test(ua) && !/Chrome|Chromium|CriOS|FxiOS|Edg|OPR|Android/.test(ua) && navigator.maxTouchPoints < 2;
    if (safariMac) {
      const img = new Image();
      img.alt = "";
      zone.append(img);
      const boucleImg = () => { img.src = "images/noel/lutin-boucle.webp"; };
      const lancerImg = () => {
        if (dejaVu) { boucleImg(); zone.classList.add("visible"); return; }
        const anim = new Image();
        anim.onload = () => {
          img.src = anim.src; zone.classList.add("visible");
          setTimeout(boucleImg, 25800);   // durée de l'histoire
        };
        anim.onerror = () => { boucleImg(); zone.classList.add("visible"); };
        anim.src = "images/noel/lutin-histoire.webp?t=" + Date.now();   // repart du début à chaque fois
      };
      if (document.readyState === "complete") setTimeout(lancerImg, 300);
      else addEventListener("load", () => setTimeout(lancerImg, 300));
      return;
    }

    const W = 416, H = 400;
    const canvas = document.createElement("canvas"); canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext("2d");
    const tampon = document.createElement("canvas"); tampon.width = W * 2; tampon.height = H;
    const tctx = tampon.getContext("2d", { willReadFrequently: true });
    const video = document.createElement("video");
    video.muted = true; video.defaultMuted = true; video.setAttribute("muted", "");
    video.playsInline = true; video.setAttribute("playsinline", ""); video.setAttribute("webkit-playsinline", "");
    video.preload = "auto";
    // Safari (iPhone) ne lit pas une vidéo absente de la page : elle y est, mais invisible
    video.className = "lutin-source";
    zone.append(canvas, video);

    // Recompose chaque image : couleurs (à gauche) + transparence (à droite)
    const sortie = ctx.createImageData(W, H);
    function dessiner() {
      if (video.readyState < 2) return;
      tctx.drawImage(video, 0, 0, W * 2, H);
      const src = tctx.getImageData(0, 0, W * 2, H).data, out = sortie.data;
      for (let y = 0; y < H; y++) {
        let i = y * W * 2 * 4, j = i + W * 4, o = y * W * 4;
        for (let x = 0; x < W; x++, i += 4, j += 4, o += 4) {
          const a = src[j];
          if (a < 8) { out[o + 3] = 0; continue; }
          const k = 255 / a;   // les couleurs sont prémultipliées
          out[o] = Math.min(255, src[i] * k); out[o + 1] = Math.min(255, src[i + 1] * k); out[o + 2] = Math.min(255, src[i + 2] * k); out[o + 3] = a;
        }
      }
      ctx.putImageData(sortie, 0, 0);
    }
    const boucle = () => {
      if (document.hidden || !canvas.isConnected) return;
      dessiner();
      if (video.requestVideoFrameCallback) video.requestVideoFrameCallback(boucle); else requestAnimationFrame(boucle);
    };
    // Lecture bloquée par le téléphone (mode économie d'énergie…) : image fixe,
    // puis l'animation démarre au premier toucher de l'écran
    function secours() {
      if (!zone.querySelector("img")) zone.insertAdjacentHTML("beforeend", '<img class="lutin-attente" src="images/noel/lutin-fixe.webp" alt="">');
      zone.classList.add("visible");
      const reprendre = () => {
        video.play().then(() => { zone.querySelector(".lutin-attente")?.remove(); boucle(); }).catch(() => {});
      };
      ["touchstart", "pointerdown", "keydown", "scroll"].forEach(t => addEventListener(t, reprendre, { once: true, passive: true }));
    }
    function jouer(src, enBoucle) {
      video.src = src; video.loop = enBoucle;
      video.load();
      const essai = video.play();
      if (essai && essai.then) essai.then(() => { zone.classList.add("visible"); boucle(); }).catch(secours);
      else { zone.classList.add("visible"); boucle(); }
    }
    video.addEventListener("ended", () => jouer("images/noel/lutin-boucle.mp4", true));
    document.addEventListener("visibilitychange", () => { if (!document.hidden && !video.paused) boucle(); });

    const lancer = () => {
      if (dejaVu) { jouer("images/noel/lutin-boucle.mp4", true); return; }
      jouer("images/noel/lutin-histoire.mp4", false);
    };
    if (document.readyState === "complete") setTimeout(lancer, 300);
    else addEventListener("load", () => setTimeout(lancer, 300));
  })();

  // ─── Neige en profondeur ───
  if (reduit || R.neige === false) return;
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
}
})();
