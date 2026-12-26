import { formatPrix } from "./outils.ts";
import type { Produit } from "./types.ts";
import "./style.css";
import { catalogue } from "./catalogue.ts";
import type { LignePanier } from "./types";
let panier: LignePanier[] = [];

import {
  ajouterAuPanier,
  retirerDuPanier,
  nombreArticles,
  totalPanier,
  changerQuantite
} from "./panier.ts";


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
const messagePanierVide = trouver<HTMLParagraphElement>(
  "#message-panier-vide"
);
const boutonViderPanier = trouver<HTMLButtonElement>("#vider-panier");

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


function produitsAffiches(): Produit[] {
  const recherche = champRecherche.value.trim().toLowerCase();
  const categorie = filtreCategorie.value;

  return catalogue.filter((produit) => {
    const correspondCategorie =
      categorie === "toutes" || produit.categorie === categorie;

    const correspondRecherche =
      produit.nom.toLowerCase().includes(recherche);

    return correspondCategorie && correspondRecherche;
  });
}
function afficherCatalogue(): void {
  const produits = produitsAffiches();

  if (produits.length === 0) {
    const message = document.createElement("p");
    message.textContent = "Aucun produit ne correspond à votre recherche.";
    zoneCatalogue.replaceChildren(message);
    return;
  }

  zoneCatalogue.replaceChildren(...produits.map(creerCarte));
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
  const panierEstVide = panier.length === 0;

  messagePanierVide.hidden = !panierEstVide;
  boutonViderPanier.disabled = panierEstVide;

  if (panierEstVide) {
    listePanier.replaceChildren();
  } else {
    listePanier.replaceChildren(...panier.map(creerLignePanier));
  }

  zoneTotal.textContent = formatPrix(totalPanier(panier));
  compteur.textContent = String(nombreArticles(panier));
}

boutonViderPanier.addEventListener("click", () => {
  const confirmation = confirm("Voulez-vous vraiment vider votre panier ?");

  if (confirmation) {
    panier = [];
    afficherPanier();
  }
});
champRecherche.addEventListener("input", afficherCatalogue);
filtreCategorie.addEventListener("change", afficherCatalogue);

afficherCatalogue();
afficherPanier();
