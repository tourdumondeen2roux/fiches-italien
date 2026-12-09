// Mots par défaut (utilisés la première fois)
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