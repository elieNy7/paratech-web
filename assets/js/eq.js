/*
 * Premier exercice de MAESTRO : un filtre en cloche que l'on déplace à la
 * souris, au doigt ou au clavier. Repris de l'accueil de la formation.
 */
(function () {
  "use strict";
  var racine = document.querySelector("[data-eq]");
  if (!racine) return;

  var W = 1000, H = 240, MILIEU = H / 2, DB_MAX = 12, PX_PAR_DB = (MILIEU - 20) / DB_MAX;
  var F_MIN = 20, DECADES = 3, OCTAVES = 0.55;
  var $ = function (s) { return document.querySelector(s); };
  var zone = $(".eq-zone"), poignee = $(".eq-poignee"), trait = $(".eq-courbe"), aplat = $(".eq-aplat"), bouton = $("[data-eq-ecoute]");
  var etat = { f: 2500, g: 6 }, filtre = null, audio = null, glisse = false;

  // [limite en Hz, nom, effet d'une hausse, effet d'une baisse]
  var TEXTES = {
    fr: {
      plat: "Courbe à plat : le signal passe sans modification.", ecouter: "Écouter le réglage", arreter: "Arrêter le son", point: "Point d'égalisation", a: " à ",
      bandes: [
        [150, "Grave", "Le kick et la basse prennent du poids. Trop, et la salle se met à gronder.", "Vous retirez le grondement de scène et les bruits de manipulation du micro."],
        [500, "Bas-médium", "Le son s'épaissit, puis devient boueux et masque la voix.", "La voix se dégage. C'est la coupe la plus fréquente sur une voix en église."],
        [2000, "Médium", "La voix avance dans le mix. Un excès sonne nasal, comme au téléphone.", "Le son se creuse et recule derrière les autres instruments."],
        [6000, "Haut-médium", "Les consonnes ressortent et l'on comprend mieux les paroles. Trop, et le son devient agressif.", "Le son s'adoucit : moins de dureté et de sifflantes."],
        [Infinity, "Aigu", "De l'air et de la brillance sur les cymbales et les voix.", "Le son s'assombrit et perd du détail."]
      ]
    },
    en: {
      plat: "Flat curve: the signal goes through unchanged.", ecouter: "Listen to the setting", arreter: "Stop the sound", point: "Equaliser point", a: " at ",
      bandes: [
        [150, "Low", "The kick and bass gain weight. Too much and the room starts to rumble.", "You remove stage rumble and microphone handling noise."],
        [500, "Low-mid", "The sound thickens, then turns muddy and hides the voice.", "The voice opens up. This is the most common cut on a voice in church."],
        [2000, "Mid", "The voice moves forward in the mix. Too much sounds nasal, like a telephone.", "The sound hollows out and falls behind the other instruments."],
        [6000, "High-mid", "Consonants stand out and the words are clearer. Too much and the sound turns harsh.", "The sound softens: less harshness and fewer sharp S sounds."],
        [Infinity, "High", "Air and brightness on cymbals and voices.", "The sound darkens and loses detail."]
      ]
    }
  };

  function langue() { return document.documentElement.lang === "en" ? "en" : "fr"; }
  function borne(v, min, max) { return Math.min(max, Math.max(min, v)); }
  function freqDeX(x) { return F_MIN * Math.pow(10, DECADES * x / W); }
  function yDeGain(g) { return MILIEU - g * PX_PAR_DB; }
  function nombre(n, d) { var s = n.toFixed(d); return langue() === "fr" ? s.replace(".", ",") : s; }
  function texteFreq(f) { return f >= 1000 ? nombre(f / 1000, f >= 10000 ? 0 : 1) + " kHz" : Math.round(f) + " Hz"; }
  function texteGain(g) { return Math.abs(g) < 0.05 ? "0 dB" : (g > 0 ? "+" : "−") + nombre(Math.abs(g), 1) + " dB"; }

  function dessiner() {
    var T = TEXTES[langue()], d = "", i;
    for (i = 0; i <= 120; i++) {
      var x = W * i / 120, oct = Math.log2(freqDeX(x) / etat.f);
      d += (i ? " L" : "M") + x.toFixed(1) + " " + yDeGain(etat.g * Math.exp(-(oct * oct) / (2 * OCTAVES * OCTAVES))).toFixed(1);
    }
    trait.setAttribute("d", d);
    aplat.setAttribute("d", d + " L" + W + " " + MILIEU + " L0 " + MILIEU + " Z");
    poignee.style.setProperty("--x", 100 * Math.log10(etat.f / F_MIN) / DECADES + "%");
    poignee.style.setProperty("--y", 100 * yDeGain(etat.g) / H + "%");

    for (i = 0; etat.f >= T.bandes[i][0]; i++);
    var b = T.bandes[i];
    racine.dataset.bande = i + 1;
    $("[data-eq-nom]").textContent = b[1];
    $("[data-eq-freq]").textContent = texteFreq(etat.f);
    $("[data-eq-gain]").textContent = texteGain(etat.g);
    $("[data-eq-effet]").textContent = Math.abs(etat.g) < 1 ? T.plat : etat.g > 0 ? b[2] : b[3];
    poignee.setAttribute("aria-label", T.point);
    poignee.setAttribute("aria-valuenow", etat.g.toFixed(1));
    poignee.setAttribute("aria-valuetext", texteGain(etat.g) + T.a + texteFreq(etat.f) + ", " + b[1].toLowerCase());
    bouton.textContent = audio ? T.arreter : T.ecouter;
    bouton.setAttribute("aria-pressed", audio ? "true" : "false");
    if (filtre) { filtre.frequency.value = etat.f; filtre.gain.value = etat.g; }
  }

  function regler(f, g) {
    etat.f = borne(f, 30, 16000);
    etat.g = borne(Math.round(g * 2) / 2, -DB_MAX, DB_MAX);
    dessiner();
  }

  // On ne glisse que depuis le point. Ailleurs, un appui place le point sans
  // bloquer le défilement de la page sur un téléphone.
  function depuis(e) {
    var r = zone.getBoundingClientRect();
    regler(freqDeX(borne((e.clientX - r.left) / r.width, 0, 1) * W), (MILIEU - borne((e.clientY - r.top) / r.height, 0, 1) * H) / PX_PAR_DB);
  }
  function lacher() { glisse = false; racine.classList.remove("eq-glisse"); }
  zone.addEventListener("pointerdown", function (e) {
    if (e.button !== 0) return;
    if (e.target !== poignee && e.pointerType !== "mouse") return; // au doigt : voir « click »
    depuis(e);
    glisse = true;
    zone.setPointerCapture(e.pointerId);
    racine.classList.add("eq-glisse");
    poignee.focus({ preventScroll: true });
    e.preventDefault();
  });
  zone.addEventListener("pointermove", function (e) { if (glisse) depuis(e); });
  zone.addEventListener("pointerup", lacher);
  zone.addEventListener("pointercancel", lacher);
  zone.addEventListener("click", function (e) { if (e.target !== poignee) depuis(e); });

  poignee.addEventListener("keydown", function (e) {
    var f = etat.f, g = etat.g, pasF = e.shiftKey ? 2 : Math.pow(2, 1 / 6), pasG = e.shiftKey ? 3 : 0.5;
    if (e.key === "ArrowRight") f *= pasF;
    else if (e.key === "ArrowLeft") f /= pasF;
    else if (e.key === "ArrowUp") g += pasG;
    else if (e.key === "ArrowDown") g -= pasG;
    else if (e.key === "Home") g = 0;
    else return;
    e.preventDefault();
    regler(f, g);
  });

  // Écoute : du bruit rose passe dans un vrai filtre réglé comme la courbe.
  function bruitRose(ctx) {
    var n = ctx.sampleRate * 2, tampon = ctx.createBuffer(1, n, ctx.sampleRate), d = tampon.getChannelData(0), b = [0, 0, 0];
    for (var i = 0; i < n; i++) {
      var w = Math.random() * 2 - 1;
      b[0] = 0.99765 * b[0] + w * 0.0990460;
      b[1] = 0.96300 * b[1] + w * 0.2965164;
      b[2] = 0.57000 * b[2] + w * 1.0526913;
      d[i] = (b[0] + b[1] + b[2] + w * 0.1848) * 0.11;
    }
    return tampon;
  }
  var Contexte = window.AudioContext || window.webkitAudioContext;
  if (Contexte) {
    bouton.hidden = false;
    bouton.addEventListener("click", function () {
      if (audio) { audio.close(); audio = filtre = null; dessiner(); return; }
      audio = new Contexte();
      var source = audio.createBufferSource(), volume = audio.createGain();
      source.buffer = bruitRose(audio); source.loop = true;
      filtre = audio.createBiquadFilter(); filtre.type = "peaking"; filtre.Q.value = 1.4;
      volume.gain.value = 0.1; // bas : la cloche peut ajouter 12 dB, souvent aux écouteurs
      source.connect(filtre).connect(volume).connect(audio.destination);
      source.start();
      dessiner();
    });
  }

  document.addEventListener("paratech:langue", dessiner);
  dessiner();
})();
