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
  const reduit = matchMedia("(prefers-reduced-motion: reduce)").matches;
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
})();
