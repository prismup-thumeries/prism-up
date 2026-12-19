// ============================================================
// PRISM UP — Carte « cadeau mystère » de l'accueil
// Contenu modifiable dans l'admin (section Surprise → data/surprise.json).
//   • avant la révélation : paquet cadeau, compte à rebours, « Me le rappeler »
//   • à l'heure dite : le cadeau s'ouvre tout seul (confettis) et affiche le lien
//   • après « fin_affichage » : la carte disparaît
// ============================================================

function afficherSurprise(zone) {
  const s = SURPRISE;
  if (!zone || !s || !s.actif || !s.revelation) return;
  const revelation = new Date(s.revelation);
  if (isNaN(revelation)) return;
  if (s.fin_affichage && dateLocale(s.fin_affichage.slice(0, 10)) < aujourdhui()) return;
  const reduit = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const cadeau = `
    <svg class="cadeau" viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <linearGradient id="kdo-boite" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a3206c"/><stop offset="1" stop-color="#5e0a3a"/></linearGradient>
        <linearGradient id="kdo-couvercle" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b52a7a"/><stop offset="1" stop-color="#840f52"/></linearGradient>
        <linearGradient id="kdo-or" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d9a64a"/><stop offset=".5" stop-color="#ffe2a1"/><stop offset="1" stop-color="#c99236"/></linearGradient>
        <radialGradient id="kdo-halo"><stop offset="0" stop-color="#f2c46d" stop-opacity=".55"/><stop offset="1" stop-color="#f2c46d" stop-opacity="0"/></radialGradient>
      </defs>
      <circle class="kdo-halo" cx="60" cy="58" r="56" fill="url(#kdo-halo)"/>
      <ellipse cx="60" cy="110" rx="40" ry="5" fill="#000" opacity=".22"/>
      <g class="kdo-boite">
        <rect x="20" y="52" width="80" height="56" rx="6" fill="url(#kdo-boite)"/>
        <rect x="54" y="52" width="12" height="56" fill="url(#kdo-or)"/>
        <rect x="24" y="56" width="10" height="46" rx="4" fill="#fff" opacity=".08"/>
      </g>
      <g class="kdo-couvercle">
        <rect x="14" y="38" width="92" height="18" rx="5" fill="url(#kdo-couvercle)"/>
        <rect x="54" y="38" width="12" height="18" fill="url(#kdo-or)"/>
        <path d="M60 38 C48 22 30 26 36 34 C40 39 52 39 60 38 Z" fill="url(#kdo-or)"/>
        <path d="M60 38 C72 22 90 26 84 34 C80 39 68 39 60 38 Z" fill="url(#kdo-or)"/>
        <circle cx="60" cy="37" r="5" fill="#e8b45a"/>
        <rect x="18" y="41" width="30" height="4" rx="2" fill="#fff" opacity=".14"/>
      </g>
    </svg>`;

  zone.innerHTML = `
    <section class="surprise" aria-live="polite">
      <button class="surprise-cadeau" type="button" aria-label="Le cadeau">${cadeau}<span class="surprise-bulle" hidden></span></button>
      <div class="surprise-texte">
        <p class="surprise-eyebrow">Surprise</p>
        <h2></h2>
        <p class="surprise-phrase"></p>
        <div class="surprise-compte" role="timer"></div>
      </div>
      <div class="surprise-actions"></div>
      <canvas class="surprise-confettis" aria-hidden="true"></canvas>
    </section>`;

  const carte = zone.querySelector(".surprise");
  const bouton = carte.querySelector(".surprise-cadeau");
  const bulle = carte.querySelector(".surprise-bulle");
  const compte = carte.querySelector(".surprise-compte");
  const deux = n => String(n).padStart(2, "0");

  function avant() {
    carte.classList.remove("revelee");
    carte.querySelector("h2").textContent = s.titre || "Quelque chose se prépare…";
    carte.querySelector(".surprise-phrase").textContent = s.texte || "";
    carte.querySelector(".surprise-actions").innerHTML = `
      <button class="btn btn-ghost btn-sm" data-rappel aria-label="Me le rappeler" title="Me le rappeler">${ico("cloche", 16)}<span>Me le rappeler</span></button>`;
    carte.querySelector("[data-rappel]").addEventListener("click", rappel);
  }

  function apres(avecFete) {
    carte.classList.add("revelee");
    compte.innerHTML = "";
    carte.querySelector("h2").textContent = s.apres_titre || "La surprise est arrivée !";
    carte.querySelector(".surprise-phrase").textContent = s.apres_texte || "";
    carte.querySelector(".surprise-actions").innerHTML = s.apres_lien
      ? `<a class="btn btn-primary btn-sm" href="${s.apres_lien}" ${/^https?:/.test(s.apres_lien) ? 'target="_blank" rel="noopener"' : ""}>${s.apres_texteLien || "Découvrir"}</a>` : "";
    if (avecFete && !reduit) confettis();
  }

  // Compte à rebours en direct
  let minuteur = null;
  function tic() {
    const reste = revelation - Date.now();
    if (reste <= 0) {
      clearInterval(minuteur);
      let dejaVu = false;
      try { dejaVu = sessionStorage.getItem("surprise-vue") === s.revelation; sessionStorage.setItem("surprise-vue", s.revelation); } catch (e) {}
      apres(!dejaVu);
      return;
    }
    const j = Math.floor(reste / 864e5), h = Math.floor(reste / 36e5) % 24, m = Math.floor(reste / 6e4) % 60, sec = Math.floor(reste / 1e3) % 60;
    compte.innerHTML = [[j, "jours"], [h, "h"], [m, "min"], [sec, "s"]]
      .map(([v, u], i) => i === 0 && v === 0 ? "" : `<span><b>${i === 0 ? v : deux(v)}</b><small>${u}</small></span>`).join("");
  }

  // Une fois révélée : toucher le cadeau ou la carte mène au lien de la surprise
  function allerAuLien() {
    if (!s.apres_lien) { if (!reduit) confettis(); return; }
    if (/^https?:/.test(s.apres_lien)) window.open(s.apres_lien, "_blank", "noopener");
    else location.href = s.apres_lien;
  }
  carte.addEventListener("click", e => {
    if (!carte.classList.contains("revelee") || e.target.closest("a, button")) return;
    allerAuLien();
  });

  // Toucher le cadeau avant l'heure : il tremble, « Pas encore ! »
  let cache;
  bouton.addEventListener("click", () => {
    if (carte.classList.contains("revelee")) { allerAuLien(); return; }
    bouton.classList.remove("secoue"); void bouton.offsetWidth; bouton.classList.add("secoue");
    const reste = revelation - Date.now();
    const jours = Math.floor(reste / 864e5);
    bulle.textContent = jours >= 2 ? `Pas encore ! Encore ${jours} jours…` : jours === 1 ? "Pas encore ! Plus qu'un jour…" : "Pas encore ! C'est pour très bientôt…";
    bulle.hidden = false;
    clearTimeout(cache); cache = setTimeout(() => { bulle.hidden = true; }, 2200);
  });

  // « Me le rappeler » : rendez-vous ajouté à l'agenda du téléphone, alerte 30 min avant
  function rappel() {
    const d = revelation, f = new Date(+d + 30 * 6e4);
    const iso = x => `${x.getFullYear()}${deux(x.getMonth() + 1)}${deux(x.getDate())}T${deux(x.getHours())}${deux(x.getMinutes())}00`;
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Prism Up//FR", "BEGIN:VEVENT",
      `UID:surprise-${iso(d)}@prism-up.fr`, `DTSTAMP:${iso(new Date())}`,
      `DTSTART;TZID=Europe/Paris:${iso(d)}`, `DTEND;TZID=Europe/Paris:${iso(f)}`,
      "SUMMARY:La surprise Prism Up est dévoilée !", `DESCRIPTION:${location.origin}/`,
      "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Surprise Prism Up dans 30 minutes", "TRIGGER:-PT30M", "END:VALARM",
      "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    a.download = "surprise-prism-up.ics";
    a.click();
  }

  // Confettis prune et or
  function confettis() {
    const c = carte.querySelector(".surprise-confettis");
    const ctx = c.getContext("2d");
    const r = Math.min(devicePixelRatio || 1, 2);
    const l = c.clientWidth, h = c.clientHeight;
    c.width = l * r; c.height = h * r; ctx.setTransform(r, 0, 0, r, 0, 0);
    const origine = bouton.getBoundingClientRect(), base = carte.getBoundingClientRect();
    const ox = origine.left - base.left + origine.width / 2, oy = origine.top - base.top + origine.height / 2;
    const teintes = ["#840f52", "#f2c46d", "#e7a3c6", "#ffe2a1", "#b52a7a"];
    const bouts = Array.from({ length: 90 }, () => {
      const angle = Math.random() * Math.PI * 2, vitesse = 3 + Math.random() * 6;
      return { x: ox, y: oy, vx: Math.cos(angle) * vitesse, vy: Math.sin(angle) * vitesse - 4, rot: Math.random() * 6, vr: (Math.random() - .5) * .4,
               w: 4 + Math.random() * 5, hgt: 6 + Math.random() * 6, c: teintes[Math.floor(Math.random() * teintes.length)], vie: 1 };
    });
    let avant = performance.now();
    const anime = t => {
      const dt = Math.min((t - avant) / 16.7, 3); avant = t;
      ctx.clearRect(0, 0, l, h);
      let vivants = 0;
      for (const b of bouts) {
        if (b.vie <= 0) continue;
        vivants++;
        b.vy += 0.22 * dt; b.vx *= 0.99; b.x += b.vx * dt; b.y += b.vy * dt; b.rot += b.vr * dt; b.vie -= 0.009 * dt;
        ctx.save(); ctx.globalAlpha = Math.max(0, b.vie); ctx.translate(b.x, b.y); ctx.rotate(b.rot);
        ctx.fillStyle = b.c; ctx.fillRect(-b.w / 2, -b.hgt / 2, b.w, b.hgt); ctx.restore();
      }
      if (vivants) requestAnimationFrame(anime); else ctx.clearRect(0, 0, l, h);
    };
    requestAnimationFrame(anime);
  }

  if (revelation - Date.now() <= 0) {
    let dejaVu = false;
    try { dejaVu = sessionStorage.getItem("surprise-vue") === s.revelation; sessionStorage.setItem("surprise-vue", s.revelation); } catch (e) {}
    apres(!dejaVu);
  } else {
    avant();
    tic();
    minuteur = setInterval(tic, 1000);
  }
}
