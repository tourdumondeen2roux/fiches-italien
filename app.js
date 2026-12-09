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

const carte = document.getElementById("carte");
const compteur = document.getElementById("compteur");
const resultat = document.getElementById("resultat");
const champ = document.getElementById("reponse");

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
  changerScore(false);
}

function estBon() {
  const dit = normaliser(champ.value);
  if (!dit) return false;
  const attendu = normaliser(mots[index].it);
  return dit === attendu || dit.split(" ").includes(attendu);
}

function verifier(auto) {
  const dit = normaliser(champ.value);
  if (!dit) return;
  if (estBon()) {
    clearTimeout(minuteur);
    dejaValide = true;
    carte.textContent = mots[index].it;
    carte.className = "verso";
    resultat.textContent = "✅ Bravo !";
    changerScore(true);
    minuteur = setTimeout(motSuivant, 1200);
  } else if (auto !== true) {
    carte.className = "faux";
    resultat.textContent = "❌ J'ai compris : « " + champ.value + " ». Réessayez.";
  }
}

document.getElementById("verifier").addEventListener("click", () => verifier(false));
document.getElementById("oui").addEventListener("click", motSuivant);
document.getElementById("non").addEventListener("click", voirReponse);
champ.addEventListener("keydown", (e) => { if (e.key === "Enter") verifier(false); });
champ.addEventListener("input", () => {
  if (!dejaValide && estBon()) verifier(true);
});

afficher();
