// ============================================================
// PRISM UP — Ambiance du Nouvel An (chargée seulement pendant la période,
// voir THEMES_SAISON dans js/main.js). Aperçu : ?theme=nouvel_an
//   1. une boule à facettes accrochée dans le coin, qui tourne doucement
//      (la toucher : elle accélère et lâche des paillettes)
//   2. ses reflets : quelques taches de lumière qui glissent sur le fond
//   3. sur l'accueil, l'année en compteur mécanique : le dernier chiffre
//      passe de 6 à 7 à minuit (en direct si la page est ouverte), avec le
//      compte à rebours avant, et les vœux après
// Réglages dans l'admin (Saisons → Thèmes → Nouvel An).
// ============================================================

(function () {
  const pret = (typeof REGLAGES_THEMES !== "undefined" && REGLAGES_THEMES) || Promise.resolve();
  pret.then(() => {
    const t = typeof THEME_ACTIF !== "undefined" ? THEME_ACTIF : { nom: "nouvel_an" };
    if (!t || t.nom !== "nouvel_an" || document.documentElement.dataset.nouvelAn) return;
    document.documentElement.dataset.nouvelAn = "1";
    nouvelAn(t.reglages || {});
  });

function nouvelAn(R) {
  // Les animations restent actives même si l'appareil demande d'en réduire
  // (Chrome sur Windows/Android coupe souvent ce réglage par défaut) : elles sont lentes,
  // et la pellicule s'arrête dès qu'on la touche ou la survole.
  const reduit = false;
  const hasard = (a, b) => a + Math.random() * (b - a);

  // L'année qu'on fête : en décembre, celle d'après
  const maintenant = new Date();
  const annee = maintenant.getMonth() === 11 ? maintenant.getFullYear() + 1 : maintenant.getFullYear();
  const minuit = new Date(annee, 0, 1, 0, 0, 0);

  // ─── Paillettes (tir depuis un point de l'écran) ───
  function paillettes(x, y, nombre = 70) {
    if (reduit) return;
    const c = document.createElement("canvas");
    c.className = "na-paillettes";
    const dpr = Math.min(2, devicePixelRatio || 1);
    c.width = innerWidth * dpr; c.height = innerHeight * dpr;
    document.body.append(c);
    const g = c.getContext("2d");
    g.scale(dpr, dpr);
    const teintes = ["#f3dca6", "#e9cf9a", "#ffffff", "#c6bbff", "#d8d3e8"];
    const p = Array.from({ length: nombre }, () => {
      const a = hasard(-Math.PI, 0), v = hasard(3, 9);
      return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, r: hasard(0, 6.3), vr: hasard(-0.3, 0.3),
               l: hasard(4, 8), h: hasard(2, 4), c: teintes[Math.floor(Math.random() * teintes.length)], vie: 1 };
    });
    let debut = 0;
    const image = t => {
      if (!debut) debut = t;
      g.clearRect(0, 0, innerWidth, innerHeight);
      let vivants = 0;
      p.forEach(q => {
        q.vy += 0.22; q.vx *= 0.985; q.x += q.vx; q.y += q.vy; q.r += q.vr; q.vie -= 0.009;
        if (q.vie <= 0 || q.y > innerHeight + 20) return;
        vivants++;
        g.save(); g.globalAlpha = Math.min(1, q.vie * 1.6); g.translate(q.x, q.y); g.rotate(q.r);
        g.scale(1, Math.abs(Math.cos(q.r * 2)) + 0.15);       // la paillette tourne sur elle-même
        g.fillStyle = q.c; g.fillRect(-q.l / 2, -q.h / 2, q.l, q.h); g.restore();
      });
      if (vivants && t - debut < 4000) requestAnimationFrame(image); else c.remove();
    };
    requestAnimationFrame(image);
  }

  // ─── 1. La boule à facettes, dans le coin en haut à droite ───
  if (R.boule !== false) {
    const boule = document.createElement("button");
    boule.type = "button";
    boule.className = "na-boule";
    boule.setAttribute("aria-label", "Boule à facettes");
    // Facettes : une bande de petits carrés aux reflets au hasard, qui défile derrière un masque rond
    const fac = document.createElement("canvas");
    const T = 7, colonnes = 32, lignes = 10;
    fac.width = colonnes * T; fac.height = lignes * T;
    const g = fac.getContext("2d");
    for (let i = 0; i < colonnes; i++) for (let j = 0; j < lignes; j++) {
      const v = Math.random();
      const l = v > 0.93 ? 98 : v > 0.75 ? hasard(72, 86) : hasard(30, 62);
      g.fillStyle = `hsl(${v > 0.85 ? 250 : 40}, ${v > 0.85 ? 40 : 18}%, ${l}%)`;
      g.fillRect(i * T + 0.5, j * T + 0.5, T - 1, T - 1);
    }
    const motif = fac.toDataURL();
    boule.innerHTML = `<span class="na-fil"></span><span class="na-sphere" style="--motif:url(${motif})"><span class="na-eclat"></span><span class="na-eclat e2"></span></span>`;
    document.body.append(boule);
    boule.addEventListener("click", () => {
      boule.classList.remove("vite"); void boule.offsetWidth; boule.classList.add("vite");
      const r = boule.querySelector(".na-sphere").getBoundingClientRect();
      paillettes(r.left + r.width / 2, r.top + r.height / 2, 60);
    });

    // ─── 2. Ses reflets sur le fond ───
    if (!reduit) {
      const reflets = document.createElement("div");
      reflets.className = "na-reflets";
      reflets.setAttribute("aria-hidden", "true");
      const couleurs = ["255, 244, 214", "233, 207, 154", "198, 187, 255", "255, 255, 255"];
      reflets.innerHTML = Array.from({ length: matchMedia("(max-width: 760px)").matches ? 9 : 16 }, (_, i) => {
        const t = hasard(4, 9);
        return `<span style="top:${hasard(4, 92).toFixed(1)}%;width:${t}px;height:${t}px;--c:${couleurs[i % couleurs.length]};animation-duration:${hasard(16, 30).toFixed(1)}s;animation-delay:${hasard(-30, 0).toFixed(1)}s"></span>`;
      }).join("");
      document.body.prepend(reflets);
    }
  }

  // ─── 4. La pellicule de l'année (accueil), chargée une fois la page affichée ───
  const zonePellicule = document.getElementById("pellicule-annee");
  if (zonePellicule && R.pellicule !== false) {
    const lancer = () => pellicule(zonePellicule, reduit);
    if (document.readyState === "complete") setTimeout(lancer, 200);
    else addEventListener("load", () => setTimeout(lancer, 200), { once: true });
  }

  // ─── 3. Le compteur de l'année (accueil) ───
  const zone = document.getElementById("bandeau-saison");
  if (!zone || R.bandeau === false) return;
  const avant = String(annee - 1), apres = String(annee);
  // Les chiffres qui changent (en général, seulement le dernier) deviennent des roues
  const roues = apres.split("").map((ch, i) => ch === avant[i]
    ? `<span class="na-chiffre">${ch}</span>`
    : `<span class="na-chiffre na-roue"><span class="na-piste"><span>${avant[i]}</span><span>${ch}</span></span></span>`).join("");
  zone.innerHTML = `
    <a class="season-banner na-bandeau" href="${R.lien || "cours.html"}">
      <span class="na-annee" role="img" aria-label="${apres}">${roues}</span>
      <span class="na-texte"><strong></strong><span class="muted"></span></span>
      <span class="chev">→</span>
    </a>`;
  const bandeau = zone.querySelector(".na-bandeau");
  const titre = bandeau.querySelector("strong"), texte = bandeau.querySelector(".muted");
  const deux = n => String(n).padStart(2, "0");

  function voeux(enDirect) {
    bandeau.classList.add("passee");
    titre.textContent = `Bonne année ${apres} !`;
    texte.textContent = R.texte_voeux || "Toute l'équipe Prism Up vous souhaite une belle année en rythme.";
    // La première fois qu'on voit les vœux (ou à minuit pile) : la roue tourne et ça pétille
    let vu = false;
    try { vu = sessionStorage.getItem("voeux-" + apres) === "1"; sessionStorage.setItem("voeux-" + apres, "1"); } catch (e) {}
    if (vu && !enDirect) { bandeau.classList.add("sans-transition", "tourne"); return; }
    setTimeout(() => {
      bandeau.classList.add("tourne");
      setTimeout(() => {
        const r = bandeau.querySelector(".na-annee").getBoundingClientRect();
        paillettes(r.right - 12, r.top + r.height / 2, enDirect ? 140 : 70);
      }, 650);
    }, enDirect ? 0 : 700);
  }

  function compte() {
    const reste = minuit - Date.now();
    if (reste <= 0) { clearInterval(minuterie); voeux(true); return; }
    if (reste >= 864e5) titre.textContent = `Plus que ${Math.ceil(reste / 864e5)} jours avant ${apres}`;
    else {
      const h = Math.floor(reste / 36e5), m = Math.floor(reste / 6e4) % 60, s = Math.floor(reste / 1e3) % 60;
      titre.textContent = `${apres} dans ${deux(h)} h ${deux(m)} min ${deux(s)} s`;
    }
    texte.textContent = R.texte_avant || `Merci pour cette belle année ${avant} à danser ensemble !`;
    // Le dernier chiffre « frémit » de temps en temps, comme s'il avait hâte
    bandeau.classList.toggle("fremit", !reduit && Math.floor(reste / 1e3) % 6 === 0);
  }

  let minuterie = null;
  if (Date.now() >= minuit) voeux(false);
  else { compte(); minuterie = setInterval(compte, 1000); }
}

// ============================================================
// La pellicule de l'année : une bande de film qui défile toute seule,
// avec la date imprimée sur chaque photo comme un appareil jetable,
// quelques cases vivantes (mini-vidéos) et un feu d'artifice à la fin.
// ============================================================
const MOMENTS_2026 = [
  { date: "19 04 '26", titre: "Workshop #1 avec Paul", img: "workshop.webp", lien: "evenements.html#passes" },
  { date: "24 05 '26", titre: "Sortie AGT Basket", img: "agt.webp", lien: "evenements.html#passes" },
  { date: "13 06 '26", titre: "Gala #0", img: "gala.webp", lien: "evenements.html#passes" },
  { date: "31 10 '26", titre: "Workshop breakdance", img: "workshop-paul.webp", lien: "evenements.html#passes" },
  { date: "31 10 '26", titre: "Workshop hip-hop", img: "workshop-jow.webp", lien: "evenements.html#passes" },
  { date: "05 12 '26", titre: "Téléthon", img: "telethon.webp", lien: "evenements.html#passes" },
  { date: "19 12 '26", titre: "Spectacle de Noël", img: "noel-danse.webp", video: "noel-danse.mp4", lien: "evenements.html#passes" },
  { date: "19 12 '26", titre: "Fête de Noël", img: "noel-groupe.webp", lien: "evenements.html#passes" },
  { date: "19 12 '26", titre: "Fête de Noël", img: "noel-scene.webp", lien: "evenements.html#passes" },
  { date: "19 12 '26", titre: "Notre t-shirt", img: "tshirt-presse.webp", video: "tshirt-presse.mp4", lien: "boutique.html" },
  { date: "19 12 '26", titre: "Notre t-shirt", img: "tshirt.webp", lien: "boutique.html" }
];

function pellicule(zone, reduit) {
  const D = "images/retro-2026/";
  const caseHtml = (m, i) => `
    <a class="pel-case" href="${m.lien}" tabindex="-1">
      ${m.video && !reduit
        ? `<video src="${D + m.video}" poster="${D + m.img}" muted playsinline loop preload="none" aria-hidden="true"></video>`
        : `<img src="${D + m.img}" alt="" loading="lazy" decoding="async">`}
      <span class="pel-date">${m.date}</span>
      <span class="pel-legende"><b>${String(i + 1).padStart(2, "0")}A</b> ${m.titre}</span>
    </a>`;
  const fin = `
    <div class="pel-case pel-fin">
      <canvas aria-hidden="true"></canvas>
      <span class="pel-fin-texte">
        <span class="pel-merci">Merci d'avoir vécu cette première année avec nous.</span>
        <span class="pel-suite">L'histoire de Prism Up ne fait que commencer.</span>
      </span>
      <span class="pel-legende"><b>${String(MOMENTS_2026.length + 1).padStart(2, "0")}A</b> À suivre…</span>
    </div>`;
  // Case 00 : la cassette du film de l'année (ouvre le lecteur)
  const vhs = `
    <button class="pel-case pel-vhs" type="button" tabindex="-1" data-recap>
      ${reduit
        ? `<img src="${D}recap-vhs.webp" alt="" loading="lazy">`
        : `<video src="${D}recap-vhs.mp4" poster="${D}recap-vhs.webp" muted playsinline loop preload="none" aria-hidden="true"></video>`}
      <span class="pel-play" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg></span>
      <span class="pel-date">▶ PLAY</span>
      <span class="pel-legende"><b>00A</b> Le film de l'année · 30 s</span>
    </button>`;
  const bande = vhs + MOMENTS_2026.map(caseHtml).join("") + fin;
  zone.innerHTML = `
    <section class="pellicule" aria-label="Notre année 2026 en photos">
      <div class="pel-tete">
        <p class="pel-surtitre">Rembobinons 2026</p>
        <h2>Notre toute première année</h2>
        <button class="mini-cas" type="button" data-recap aria-label="Voir le film de l'année" title="Le film de l'année">
          ${cassetteSVG("2026", true)}
        </button>
      </div>
      <div class="pel-piste"><div class="pel-glisse"><div class="pel-bande">${bande}${reduit ? "" : bande}</div></div></div>
    </section>`;
  const section = zone.querySelector(".pellicule");
  requestAnimationFrame(() => section.classList.add("visible"));
  const piste = section.querySelector(".pel-piste");

  // Défilement continu : une animation CSS (fluide, gérée par la carte graphique).
  // On peut la faire glisser du doigt ; elle repart de là où on l'a lâchée.
  if (!reduit) {
    const bandeEl = piste.querySelector(".pel-bande");
    const glisse = piste.querySelector(".pel-glisse");
    const VITESSE = matchMedia("(max-width: 760px)").matches ? 28 : 36;   // px par seconde
    let moitie = 0, duree = 0, decalage = 0;
    const regler = (depart = 0) => {         // depart : position voulue, entre -moitie et 0
      moitie = bandeEl.scrollWidth / 2;
      duree = moitie / VITESSE;
      bandeEl.style.animation = "none"; void bandeEl.offsetWidth;
      bandeEl.style.animation = `pel-defile ${duree.toFixed(2)}s linear ${(-(-depart / moitie) * duree).toFixed(2)}s infinite`;
      decalage = 0; glisse.style.transform = "";
    };
    const positionAnim = () => new DOMMatrixReadOnly(getComputedStyle(bandeEl).transform).m41;
    const ramener = t => { t = t % moitie; return t > 0 ? t - moitie : t; };
    regler();
    let attente; addEventListener("resize", () => { clearTimeout(attente); attente = setTimeout(() => regler(ramener(positionAnim() + decalage)), 200); });

    let tenu = false, x0 = 0, base = 0, bouge = 0, anim0 = 0;
    piste.addEventListener("pointerdown", e => {
      tenu = true; bouge = 0; x0 = e.clientX;
      piste.classList.add("tenu");
      anim0 = positionAnim(); base = decalage;
    });
    addEventListener("pointermove", e => {
      if (!tenu) return;
      const dx = e.clientX - x0; bouge = Math.max(bouge, Math.abs(dx));
      decalage = ramener(anim0 + base + dx) - anim0;
      glisse.style.transform = `translate3d(${decalage}px,0,0)`;
    }, { passive: true });
    const lacher = () => {
      if (!tenu) return;
      tenu = false; piste.classList.remove("tenu");
      if (bouge > 3) regler(ramener(anim0 + decalage));
    };
    addEventListener("pointerup", lacher); addEventListener("pointercancel", lacher);
    // Un glisser n'ouvre pas la photo
    piste.addEventListener("click", e => { if (bouge > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
    piste.addEventListener("dragstart", e => e.preventDefault());
  }

  // Les cases vivantes ne tournent que quand on les voit
  const obs = new IntersectionObserver(entrees => entrees.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) { v.preload = "auto"; v.play().catch(() => {}); } else v.pause();
  }), { threshold: 0.2 });
  section.querySelectorAll("video").forEach(v => obs.observe(v));

  // Le film de l'année : un lecteur plein écran, façon « story »
  section.addEventListener("click", e => {
    const b = e.target.closest("[data-recap]");
    if (!b) return;
    e.preventDefault();
    lecteurRecap(b);
  });

  // Le feu d'artifice de la dernière case
  section.querySelectorAll(".pel-fin canvas").forEach(c => feuArtifice(c, reduit));
}

function feuArtifice(canvas, reduit) {
  const g = canvas.getContext("2d");
  const dpr = Math.min(2, devicePixelRatio || 1);
  let L = 0, H = 0;
  const taille = () => { L = canvas.clientWidth; H = canvas.clientHeight; canvas.width = L * dpr; canvas.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); };
  taille(); addEventListener("resize", taille);
  const teintes = [[243, 220, 166], [198, 187, 255], [255, 255, 255], [231, 163, 198], [233, 207, 154]];
  const fusees = [], etincelles = [];
  const tirer = () => fusees.push({ x: L * (0.15 + Math.random() * 0.7), y: H + 4, vy: -(H / 34) * (0.9 + Math.random() * 0.3), cible: H * (0.1 + Math.random() * 0.22), c: teintes[Math.floor(Math.random() * teintes.length)] });
  const eclater = f => {
    const flash = g.createRadialGradient(f.x, f.y, 0, f.x, f.y, H * 0.22);
    flash.addColorStop(0, `rgba(${f.c},.35)`); flash.addColorStop(1, `rgba(${f.c},0)`);
    g.fillStyle = flash; g.fillRect(f.x - H * 0.22, f.y - H * 0.22, H * 0.44, H * 0.44);
    const n = 40 + Math.floor(Math.random() * 20), v = H / 55 * (0.8 + Math.random() * 0.5);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.2, s = v * (0.6 + Math.random() * 0.5);
      etincelles.push({ x: f.x, y: f.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, vie: 1, c: Math.random() < 0.2 ? [255, 255, 255] : f.c });
    }
  };
  if (reduit) {   // une seule gerbe, figée
    tirer(); const f = fusees.pop(); f.y = H * 0.32; eclater(f);
    etincelles.forEach(e => { g.fillStyle = `rgba(${e.c},.85)`; g.fillRect(e.x + e.vx * 12, e.y + e.vy * 12, 2, 2); });
    return;
  }
  let visible = false, prochain = 0, tourne = false;
  new IntersectionObserver(e => { visible = e[0].isIntersecting; if (visible && !tourne) { tourne = true; requestAnimationFrame(image); } }).observe(canvas);
  function image(t) {
    g.globalCompositeOperation = "destination-out";
    g.fillStyle = "rgba(0,0,0,0.16)"; g.fillRect(0, 0, L, H);           // traînées qui s'effacent
    g.globalCompositeOperation = "lighter";
    if (t > prochain && fusees.length < 3) { tirer(); prochain = t + 500 + Math.random() * 700; }
    for (let i = fusees.length - 1; i >= 0; i--) {
      const f = fusees[i]; f.y += f.vy; f.vy *= 0.985;
      g.fillStyle = `rgba(${f.c},.9)`; g.fillRect(f.x - 1, f.y, 2, 5);
      if (f.y <= f.cible || f.vy > -1) { eclater(f); fusees.splice(i, 1); }
    }
    for (let i = etincelles.length - 1; i >= 0; i--) {
      const e = etincelles[i]; e.x += e.vx; e.y += e.vy; e.vx *= 0.96; e.vy = e.vy * 0.96 + 0.05; e.vie -= 0.012;
      if (e.vie <= 0) { etincelles.splice(i, 1); continue; }
      const a = (e.vie * 0.95).toFixed(2);
      g.strokeStyle = `rgba(${e.c},${a})`; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(e.x - e.vx * 2.2, e.y - e.vy * 2.2); g.lineTo(e.x, e.y); g.stroke();   // petite traînée
      g.fillStyle = `rgba(${e.c},${a})`; g.beginPath(); g.arc(e.x, e.y, 1.5, 0, 6.29); g.fill();
    }
    if (visible || etincelles.length) requestAnimationFrame(image); else tourne = false;
  }
}
})();

// Une vraie cassette VHS dessinée (SVG) : étiquette écrite à la main, fenêtre et bobines qui tournent
let casId = 0;
function cassetteSVG(texte, petite) {
  const id = "cas" + (++casId);
  const dents = c => [0, 60, 120, 180, 240, 300].map(a =>
    `<rect x="${c - 1.1}" y="${69 - 5.6}" width="2.2" height="2.6" rx=".5" fill="#9a958f" transform="rotate(${a} ${c} 69)"/>`).join("");
  const bobine = (c, r) => `
    <g class="cas-bob">
      <circle cx="${c}" cy="69" r="${r}" fill="url(#${id}-bande)"/>
      <circle cx="${c}" cy="69" r="${r}" fill="none" stroke="rgba(0,0,0,.35)" stroke-width=".6"/>
      <circle cx="${c}" cy="69" r="6.4" fill="#e9e5dd"/>
      <circle cx="${c}" cy="69" r="2.3" fill="#1a191c"/>
      ${dents(c)}
    </g>`;
  return `
  <svg class="cas-svg" viewBox="0 0 188 104" aria-hidden="true">
    <defs>
      <linearGradient id="${id}-corps" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a282e"/><stop offset=".5" stop-color="#18171b"/><stop offset="1" stop-color="#0d0c0f"/></linearGradient>
      <radialGradient id="${id}-bande"><stop offset=".35" stop-color="#3a2a20"/><stop offset=".8" stop-color="#5a4130"/><stop offset="1" stop-color="#2a1d16"/></radialGradient>
      <linearGradient id="${id}-vitre" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.18)"/><stop offset=".4" stop-color="rgba(255,255,255,0)"/></linearGradient>
      <linearGradient id="${id}-papier" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f2e8"/><stop offset="1" stop-color="#e6dfcf"/></linearGradient>
    </defs>
    <rect x="1" y="1" width="186" height="102" rx="6" fill="url(#${id}-corps)" stroke="#3a3840" stroke-width="1"/>
    <rect x="5" y="5" width="178" height="94" rx="4" fill="none" stroke="rgba(255,255,255,.05)"/>
    ${[[9, 9], [179, 9], [9, 95], [179, 95]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="#0b0a0d" stroke="#45424b" stroke-width=".6"/><path d="M${x - 1.4} ${y}h2.8" stroke="#45424b" stroke-width=".6"/>`).join("")}
    <rect x="16" y="9" width="156" height="34" rx="2.5" fill="url(#${id}-papier)"/>
    <rect x="16" y="9" width="156" height="5" rx="2" fill="#c7463c"/>
    ${petite ? "" : [24, 31, 38].map(y => `<path d="M22 ${y}h144" stroke="#a9c0d6" stroke-width=".5"/>`).join("")}
    <text x="94" y="${petite ? 36 : 34}" text-anchor="middle" class="cas-texte" font-size="${petite ? 21 : 15}">${texte}</text>
    <rect x="44" y="50" width="100" height="38" rx="5" fill="#060607" stroke="#2f2d34"/>
    ${bobine(68, 15)}${bobine(120, 10)}
    <path d="M53 84 L135 84" stroke="#3a2a20" stroke-width="1.4"/>
    <rect x="44" y="50" width="100" height="38" rx="5" fill="url(#${id}-vitre)"/>
    <rect x="20" y="56" width="14" height="10" rx="1.5" fill="#0a090c" stroke="#34323a" stroke-width=".6"/>
    <rect x="154" y="56" width="14" height="10" rx="1.5" fill="#0a090c" stroke="#34323a" stroke-width=".6"/>
    ${[0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M${24 + i * 2.4} 92v5" stroke="#2d2b32" stroke-width=".9"/><path d="M${150 + i * 2.4} 92v5" stroke="#2d2b32" stroke-width=".9"/>`).join("")}
  </svg>`;
}

// ─── Le film de l'année : on glisse la cassette dans le magnétoscope ───
function lecteurRecap(origine) {
  const D = "images/retro-2026/";
  const mobile = matchMedia("(max-width: 760px)").matches;
  const salon = document.createElement("div");
  salon.className = "vhs-salon";
  salon.setAttribute("role", "dialog");
  salon.setAttribute("aria-modal", "true");
  salon.setAttribute("aria-label", "Le film de l'année 2026");
  salon.tabIndex = -1;
  salon.innerHTML = `
    <button class="vhs-fermer" type="button" aria-label="Fermer">
      <svg viewBox="0 0 24 24" width="22" height="22"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>
    </button>
    <div class="vhs-scene">
      <div class="tv">
        <div class="tv-ecran">
          <video class="tv-fond" src="${D}recap-2026.mp4" muted playsinline preload="auto" aria-hidden="true"></video>
          <video class="tv-video" src="${D}recap-2026.mp4" poster="${D}recap-2026.webp" playsinline preload="auto"></video>
          <div class="tv-lignes" aria-hidden="true"></div>
          <div class="tv-osd" aria-hidden="true"><span class="osd-etat">▶ PLAY</span><span class="osd-temps">SP 0:00:00</span></div>
          <div class="tv-neige" aria-hidden="true"></div>
          <div class="tv-fin">
            <p>Merci pour cette première année</p>
            <div><button class="btn btn-primary vhs-revoir" type="button">Revoir</button><button class="btn vhs-quitter" type="button">Fermer</button></div>
          </div>
        </div>
        <div class="tv-bas">
          <span class="tv-marque">PRISM UP</span>
          <span class="tv-grille"></span>
          <span class="tv-boutons"><i></i><i></i></span>
          <span class="tv-led"></span>
        </div>
      </div>
      <div class="magneto">
        <div class="mag-gauche">
          <span class="mag-marque">PRISM UP <b>VHS</b> HQ</span>
          <div class="mag-fente"><span class="cassette">${cassetteSVG("2026 MOMENTS")}</span></div>
        </div>
        <div class="mag-droite">
          <div class="mag-afficheur">--:--</div>
          <div class="mag-touches"><i></i><i></i><i></i><i></i><span class="mag-led"></span></div>
        </div>
      </div>
    </div>
    <div class="vhs-commandes">
      <button class="vhs-btn vhs-lecture" type="button" aria-label="Pause"></button>
      <button class="vhs-btn vhs-son" type="button" aria-label="Couper le son"></button>
      <span class="vhs-aide">Touchez l'écran pour mettre en pause</span>
    </div>`;
  document.body.appendChild(salon);

  const v = salon.querySelector(".tv-video");
  const fondV = salon.querySelector(".tv-fond");
  const ecran = salon.querySelector(".tv-ecran");
  const etat = salon.querySelector(".osd-etat");
  const temps = salon.querySelector(".osd-temps");
  const afficheur = salon.querySelector(".mag-afficheur");
  const btnLecture = salon.querySelector(".vhs-lecture");
  const btnSon = salon.querySelector(".vhs-son");
  const I = {
    pause: '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor"/></svg>',
    lecture: '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>',
    son: '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" fill="currentColor"/><path d="M15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>',
    muet: '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" fill="currentColor"/><path d="M16 9.5l5 5M21 9.5l-5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'
  };
  const majBoutons = () => {
    btnLecture.innerHTML = v.paused ? I.lecture : I.pause;
    btnLecture.setAttribute("aria-label", v.paused ? "Lecture" : "Pause");
    btnSon.innerHTML = v.muted ? I.muet : I.son;
    btnSon.setAttribute("aria-label", v.muted ? "Activer le son" : "Couper le son");
  };

  // Débloque la lecture avec le son tant qu'on est encore dans le geste de l'utilisateur (iPhone)
  v.muted = false;
  v.play().then(() => { v.pause(); v.currentTime = 0; }).catch(() => {});
  let audio = null;
  try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {}
  const clac = () => {           // le « clac » du magnétoscope, fabriqué à la volée
    if (!audio) return;
    const t = audio.currentTime, n = audio.sampleRate * 0.09;
    const buf = audio.createBuffer(1, n, audio.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 6);
    const src = audio.createBufferSource(), filtre = audio.createBiquadFilter(), g = audio.createGain();
    filtre.type = "bandpass"; filtre.frequency.value = 1400; filtre.Q.value = 0.8; g.gain.value = 0.5;
    src.buffer = buf; src.connect(filtre).connect(g).connect(audio.destination); src.start(t);
  };

  const avant = document.documentElement.style.overflow;
  document.documentElement.style.overflow = "hidden";
  document.querySelectorAll(".pellicule").forEach(p => p.classList.add("en-pause"));
  requestAnimationFrame(() => salon.classList.add("ouvert"));
  salon.focus({ preventScroll: true });

  const minuteurs = [];
  const apres = (ms, f) => minuteurs.push(setTimeout(f, ms));
  const tc = s => `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, "0")}:${String(Math.floor(s) % 60).padStart(2, "0")}`;
  let osdTimer;
  const osd = (texte, garder) => {
    etat.textContent = texte;
    salon.classList.add("osd-visible");
    clearTimeout(osdTimer);
    if (!garder) osdTimer = setTimeout(() => salon.classList.remove("osd-visible"), 2600);
  };

  const lancer = () => {
    salon.classList.remove("termine");
    v.play().catch(() => { v.muted = true; majBoutons(); v.play().catch(() => {}); });
  };

  // La séquence : la cassette entre, « clac », la télé s'allume, le film démarre
  apres(350, () => salon.classList.add("insere"));
  apres(1150, () => { clac(); salon.classList.add("charge"); afficheur.textContent = "PLAY"; });
  apres(1500, () => salon.classList.add("allume"));
  apres(2050, () => {
    salon.classList.add("lecture");
    if (mobile) salon.classList.add("plein");
    osd("▶ PLAY");
    lancer();
  });

  let raf;
  const boucle = () => {
    temps.textContent = "SP " + tc(v.currentTime);
    if (!v.paused && Math.abs(fondV.currentTime - v.currentTime) > 0.3) fondV.currentTime = v.currentTime;
    raf = requestAnimationFrame(boucle);
  };
  boucle();
  v.addEventListener("play", () => { if (!salon.classList.contains("lecture")) return; fondV.play().catch(() => {}); majBoutons(); if (salon.classList.contains("lecture")) osd("▶ PLAY"); afficheur.textContent = "PLAY"; });
  v.addEventListener("pause", () => { if (!salon.classList.contains("lecture")) return; fondV.pause(); majBoutons(); if (!v.ended) { osd("❚❚ PAUSE", true); afficheur.textContent = "PAUS"; } });
  v.addEventListener("ended", () => { salon.classList.add("termine"); osd("■ STOP", true); afficheur.textContent = "STOP"; });
  v.addEventListener("volumechange", majBoutons);
  majBoutons();

  const basculer = () => { if (!salon.classList.contains("lecture")) return; v.paused ? lancer() : v.pause(); };
  v.addEventListener("click", basculer);
  btnLecture.addEventListener("click", basculer);
  btnSon.addEventListener("click", () => { v.muted = !v.muted; });
  salon.querySelector(".vhs-revoir").addEventListener("click", () => { v.currentTime = 0; fondV.currentTime = 0; lancer(); });

  const fermer = () => {
    minuteurs.forEach(clearTimeout); cancelAnimationFrame(raf); clearTimeout(osdTimer);
    v.pause(); fondV.pause();
    salon.classList.remove("ouvert");
    document.documentElement.style.overflow = avant;
    document.querySelectorAll(".pellicule").forEach(p => p.classList.remove("en-pause"));
    removeEventListener("keydown", clavier);
    if (audio) audio.close().catch(() => {});
    setTimeout(() => salon.remove(), 350);
    if (origine && origine.focus) origine.focus({ preventScroll: true });
  };
  const clavier = e => {
    if (e.key === "Escape") fermer();
    if (e.key === " ") { e.preventDefault(); basculer(); }
  };
  addEventListener("keydown", clavier);
  salon.querySelector(".vhs-fermer").addEventListener("click", fermer);
  salon.querySelector(".vhs-quitter").addEventListener("click", fermer);
  salon.addEventListener("click", e => { if (e.target === salon || e.target.classList.contains("vhs-scene")) fermer(); });
}
