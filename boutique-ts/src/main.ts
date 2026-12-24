import { formatPrix } from "./outils.ts";
// console.log(formatPrix(62000));
import type { Produit } from "./types.ts";
import "./style.css";
import { catalogue } from "./catalogue.ts";
import type { LignePanier } from "./types";
let panier: LignePanier[] = [];
// import {
//   ajouterAuPanier,
//   retirerDuPanier,
//   nombreArticles,
//   totalPanier,
//   changerQuantite,
// } from "./panier";
import {
  ajouterAuPanier,
  retirerDuPanier,
  nombreArticles,
  totalPanier,
  changerQuantite
} from "./panier.ts";

console.log("La boutique démarre");
console.log('catalogue');

                      // ===============
function trouver<T extends HTMLElement>(selecteur: string): T {
  const element = document.querySelector<T>(selecteur);

  if (!element) {
    throw new Error(`Élément ${selecteur} introuvable : vérifiez index.html`);
  }

  return element;
}
const zoneCatalogue = trouver<HTMLDivElement>("#catalogue");
const listePanier = trouver<HTMLUListElement>("#lignes-panier");
const zoneTotal = trouver<HTMLElement>("#total");
const compteur = trouver<HTMLSpanElement>("#compteur");
const champRecherche = trouver<HTMLInputElement>("#recherche");
const filtreCategorie = trouver<HTMLSelectElement>("#filtre-categorie");

                      // ==============fonction creerCarte===========
function creerCarte(produit: Produit): HTMLElement {
  const article = document.createElement("article");
  article.className = "carte";

  const titre = document.createElement("h3");
  titre.textContent = produit.nom;

  const prix = document.createElement("p");
  prix.className = "prix";
  prix.textContent = formatPrix(produit.prix);

  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.textContent = "Ajouter au panier";

  if (produit.stock === 0) {
    bouton.textContent = "Épuisé";
    bouton.disabled = true;
  }
  bouton.addEventListener("click", () => {
    panier = ajouterAuPanier(panier, produit);
    afficherPanier();
  });

  article.append(titre, prix, bouton);

  return article;
}
function afficherCatalogue(): void {
  zoneCatalogue.replaceChildren(...catalogue.map(creerCarte));
}


                        // ===============creerLignePanier==============
function creerLignePanier(ligne: LignePanier): HTMLLIElement {
    const li = document.createElement("li");

    const texte = document.createElement("span");
    texte.textContent = `${ligne.quantite} x ${ligne.produit.nom} : ${formatPrix(ligne.produit.prix * ligne.quantite)}`;

    const boutonPlus = document.createElement("button");
    boutonPlus.textContent = "+";

    boutonPlus.addEventListener("click", () => {
        panier = changerQuantite(panier, ligne.produit.id, 1);
        afficherPanier();
    });

    const boutonMoins = document.createElement("button");
    boutonMoins.textContent = "-";

    boutonMoins.addEventListener("click", () => {
        panier = changerQuantite(panier, ligne.produit.id, -1);
        afficherPanier();
    });

    const boutonRetirer = document.createElement("button");
    boutonRetirer.textContent = "Retirer";

    boutonRetirer.addEventListener("click", () => {
        panier = retirerDuPanier(panier, ligne.produit.id);
        afficherPanier();
    });

    li.append(texte, boutonPlus, boutonMoins, boutonRetirer);

    return li;
}
function afficherPanier(): void {
  if (panier.length === 0) {
    const message = document.createElement("li");
    message.textContent = "Votre panier est vide";
    listePanier.replaceChildren(message);
  } else {
    listePanier.replaceChildren(...panier.map(creerLignePanier));
  }

  zoneTotal.textContent = formatPrix(totalPanier(panier));
  compteur.textContent = String(nombreArticles(panier));
}
afficherCatalogue();
afficherPanier();