const motsParDefaut = [
  { it: "Ciao", fr: "Salut", score: 0 },
  { it: "Grazie", fr: "Merci", score: 0 },
  { it: "Casa", fr: "Maison", score: 0 },
  { it: "Acqua", fr: "Eau", score: 0 },
  { it: "Pane", fr: "Pain", score: 0 },
];

let mots = motsParDefaut;
try {
  const sauve = JSON.parse(localStorage.getItem("motsV3"));
  if (Array.isArray(sauve) && sauve.length > 0) mots = sauve;
} catch (e) {}

let index = 0;
let minuteur = null;
let dejaValide = false;
let reco = null;
let ecoute = false;
let modeAuto = false;

const carte = document.getElementById("carte");
const compteur = document.getElementById("compteur");
const resultat = document.getElementById("resultat");
const champ = document.getElementById("reponse");
const boutonMicro = document.getElementById("micro");

function sauvegarder() {
  try { localStorage.setItem("motsV3", JSON.stringify(mots)); } catch (e) {}
}

function choisirCarte() {
  const poids = mots.map(m => Math.max(1, 5 - m.score));
  const total = poids.reduce((a, b) => a + b, 0);
  let tirage = Math.random() * total;
  for (let i = 0; i < mots.length; i++) {
    tirage -= poids[i];
    if (tirage <= 0) return i;
  }
  return 0;
}

function normaliser(texte) {
  return texte
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9 ]/g, "")
    .trim();
}

function afficher() {
  const mot = mots[index];
  carte.textContent = mot.fr;
  carte.className = "";
  resultat.textContent = "";
  champ.value = "";
  dejaValide = false;
  compteur.textContent = mots.length + " mots • score : " + mot.score;
}

function motSuivant() {
  clearTimeout(minuteur);
  index = choisirCarte();
  afficher();
}

function changerScore(bon) {
  const mot = mots[index];
  mot.score = bon ? Math.min(5, mot.score + 1) : Math.max(0, mot.score - 1);
  sauvegarder();
}

function voirReponse() {
  clearTimeout(minuteur);
  carte.textContent = mots[index].it;
  carte.className = "verso";
  dejaValide = true;
  changerScore(false);
}

function estBonTexte(texte) {
  const dit = normaliser(texte);
  if (!dit) return false;
  const attendu = normaliser(mots[index].it);
  return dit === attendu || dit.split(" ").includes(attendu);
}

function estBon() {
  return estBonTexte(champ.value);
}

function succes() {
  if (dejaValide) return;
  dejaValide = true;
  clearTimeout(minuteur);
  carte.textContent = mots[index].it;
  carte.className = "verso";
  resultat.textContent = "✅ Bravo !";
  changerScore(true);
  minuteur = setTimeout(motSuivant, 1200);
}

function verifier(auto) {
  const dit = normaliser(champ.value);
  if (!dit) return;
  if (estBon()) {
    succes();
  } else if (auto !== true) {
    carte.className = "faux";
    resultat.textContent = "❌ J'ai compris : « " + champ.value + " ». Réessayez.";
  }
}

/* ---------- Micro : un seul objet, ouvert en continu ---------- */

const Reconnaissance = window.SpeechRecognition || window.webkitSpeechRecognition;

function majBoutonMicro() {
  if (modeAuto) {
    boutonMicro.textContent = "🔴 Micro actif (toucher pour arrêter)";
    boutonMicro.className = "ecoute";
  } else {
    boutonMicro.textContent = "🎤 Parler";
    boutonMicro.className = "";
  }
}

function creerReco() {
  const r = new Reconnaissance();
  r.lang = "it-IT";
  r.continuous = true;
  r.interimResults = true;
  r.maxAlternatives = 5;

  r.onstart = () => { ecoute = true; majBoutonMicro(); };

  r.onresult = (event) => {
    // Si le mot est déjà validé, on ignore ce qui est dit en attendant le mot suivant
    if (dejaValide) return;
    let trouve = false;
    let dernier = "";
    const i = event.results.length - 1;
    for (let j = 0; j < event.results[i].length; j++) {
      const texte = event.results[i][j].transcript;
      if (j === 0) dernier = texte;
      if (estBonTexte(texte)) { trouve = true; dernier = texte; }
    }
    champ.value = dernier;
    if (trouve) succes();
  };

  r.onerror = (e) => {
    if (e.error === "not-allowed" || e.error === "service-not-allowed") {
      modeAuto = false;
      resultat.textContent = "Autorisez le micro et la reconnaissance vocale dans les réglages de l'iPhone.";
      majBoutonMicro();
    }
  };

  r.onend = () => {
    ecoute = false;
    // iOS coupe parfois le micro tout seul : on le relance si le mode est actif
    if (modeAuto) {
      setTimeout(() => {
        if (modeAuto && !ecoute) {
          reco = creerReco();
          try { reco.start(); } catch (e) {}
        }
      }, 300);
    } else {
      majBoutonMicro();
    }
  };

  return r;
}

function demarrerMicro() {
  if (!Reconnaissance) {
    resultat.textContent = "Micro non disponible : utilisez la dictée du clavier.";
    return;
  }
  modeAuto = true;
  majBoutonMicro();
  reco = creerReco();
  try { reco.start(); } catch (e) {}
}

function arreterMicro() {
  modeAuto = false;
  if (reco) {
    try { reco.stop(); } catch (e) {}
  }
  ecoute = false;
  majBoutonMicro();
}

boutonMicro.addEventListener("click", () => {
  if (modeAuto) {
    arreterMicro();
  } else {
    demarrerMicro();
  }
});

/* ---------- Boutons ---------- */

document.getElementById("verifier").addEventListener("click", () => verifier(false));
document.getElementById("oui").addEventListener("click", motSuivant);
document.getElementById("non").addEventListener("click", voirReponse);
champ.addEventListener("keydown", (e) => { if (e.key === "Enter") verifier(false); });
champ.addEventListener("input", () => {
  if (!dejaValide && estBon()) succes();
});

afficher();
majBoutonMicro();
