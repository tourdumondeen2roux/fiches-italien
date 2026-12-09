// Mots par défaut (utilisés la première fois)
const motsParDefaut = [
  { it: "Ciao", fr: "Salut", score: 0 },
  { it: "Grazie", fr: "Merci", score: 0 },
  { it: "Casa", fr: "Maison", score: 0 },
  { it: "Acqua", fr: "Eau", score: 0 },
  { it: "Pane", fr: "Pain", score: 0 },
];
let mots;
try {
  mots = JSON.parse(localStorage.getItem("motsV2"));
} catch (e) {
  mots = null;
}
if (!Array.isArray(mots) || mots.length === 0) mots = motsParDefaut;

let index = 0;

const carte = document.getElementById("carte");
const compteur = document.getElementById("compteur");
const resultat = document.getElementById("resultat");
const boutonMicro = document.getElementById("micro");

function sauvegarder() {
  localStorage.setItem("motsV2", JSON.stringify(mots));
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

// Enlève accents, majuscules, ponctuation pour comparer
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
  carte.textContent = mot.it;
  carte.classList.remove("verso", "faux");
  resultat.textContent = "";
  compteur.textContent = `${mots.length} mots • score de ce mot : ${mot.score}`;
}

function motSuivant() {
  index = choisirCarte();
  afficher();
}

function changerScore(bon) {
  const mot = mots[index];
  mot.score = bon ? Math.min(5, mot.score + 1) : Math.max(0, mot.score - 1);
  sauvegarder();
}

function voirReponse() {
  const mot = mots[index];
  carte.textContent = mot.fr;
  carte.classList.add("verso");
  carte.classList.remove("faux");
  changerScore(false);
}

function verifier(propositions) {
  const attendu = normaliser(mots[index].fr);
  const bon = propositions.some(p => {
    const dit = normaliser(p);
    return dit === attendu || dit.split(" ").includes(attendu);
  });

  if (bon) {
    carte.textContent = mots[index].fr;
    carte.classList.add("verso");
    carte.classList.remove("faux");
    resultat.textContent = "✅ Bravo !";
    changerScore(true);
  } else {
    carte.classList.add("faux");
    resultat.textContent = `❌ J'ai entendu : « ${propositions[0]} ». Réessayez ou voyez la réponse.`;
  }
}

// ---- Micro / reconnaissance vocale ----
const Reconnaissance = window.SpeechRecognition || window.webkitSpeechRecognition;

if (!Reconnaissance) {
  boutonMicro.disabled = true;
  boutonMicro.textContent = "🎤 Micro non disponible";
} else {
  const reco = new Reconnaissance();
  reco.lang = "fr-FR";
  reco.interimResults = false;
  reco.maxAlternatives = 5;

  reco.onstart = () => {
    boutonMicro.classList.add("ecoute");
    boutonMicro.textContent = "🎤 Je vous écoute...";
  };

  reco.onend = () => {
    boutonMicro.classList.remove("ecoute");
    boutonMicro.textContent = "🎤 Dire en français";
  };

  reco.onerror = (e) => {
    resultat.textContent = "⚠️ Erreur micro : " + e.error;
  };

  reco.onresult = (e) => {
    const propositions = [];
    for (let i = 0; i < e.results[0].length; i++) {
      propositions.push(e.results[0][i].transcript);
    }
    verifier(propositions);
  };

  boutonMicro.addEventListener("click", () => {
    resultat.textContent = "";
    try { reco.start(); } catch (err) {}
  });
}

document.getElementById("oui").addEventListener("click", motSuivant);
document.getElementById("non").addEventListener("click", voirReponse);
carte.addEventListener("click", voirReponse);

afficher();// Mots par défaut (utilisés la première fois)
const motsParDefaut = [
  { it: "Ciao", fr: "Salut", score: 0 },
  { it: "Grazie", fr: "Merci", score: 0 },
  { it: "Casa", fr: "Maison", score: 0 },
  { it: "Acqua", fr: "Eau", score: 0 },
  { it: "Pane", fr: "Pain", score: 0 },
];

// Charger les mots sauvegardés (ou les mots par défaut)
let mots = JSON.parse(localStorage.getItem("mots")) || motsParDefaut;
let index = 0;
let montreReponse = false;

const carte = document.getElementById("carte");
const compteur = document.getElementById("compteur");

function sauvegarder() {
  localStorage.setItem("mots", JSON.stringify(mots));
}

function choisirCarte() {
  // Les mots avec un petit score reviennent plus souvent
  const poids = mots.map(m => Math.max(1, 5 - m.score));
  const total = poids.reduce((a, b) => a + b, 0);
  let tirage = Math.random() * total;
  for (let i = 0; i < mots.length; i++) {
    tirage -= poids[i];
    if (tirage <= 0) return i;
  }
  return 0;
}

function afficher() {
  const mot = mots[index];
  montreReponse = false;
  carte.textContent = mot.it;
  carte.classList.remove("verso");
  compteur.textContent = `${mots.length} mots • score de ce mot : ${mot.score}`;
}

function retourner() {
  const mot = mots[index];
  montreReponse = !montreReponse;
  carte.textContent = montreReponse ? mot.fr : mot.it;
  carte.classList.toggle("verso", montreReponse);
}

function suivant(sus) {
  mots[index].score = sus
    ? Math.min(5, mots[index].score + 1)
    : Math.max(0, mots[index].score - 1);
  sauvegarder();
  index = choisirCarte();
  afficher();
}

carte.addEventListener("click", retourner);
document.getElementById("oui").addEventListener("click", () => suivant(true));
document.getElementById("non").addEventListener("click", () => suivant(false));

document.getElementById("ajouter").addEventListener("click", () => {
  const it = document.getElementById("champ-it").value.trim();
  const fr = document.getElementById("champ-fr").value.trim();
  if (!it || !fr) return;
  mots.push({ it, fr, score: 0 });
  sauvegarder();
  document.getElementById("champ-it").value = "";
  document.getElementById("champ-fr").value = "";
  compteur.textContent = `✅ "${it}" ajouté !`;
});

afficher();
