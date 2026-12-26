import {
  formatPrix,
  trierProduits,
  estTri,
  panierVersTexte,
  texteVersPanier
} from "./outils.ts";
import type { Produit, Tri } from "./types.ts";
import "./style.css";
import { catalogue } from "./catalogue.ts";
import type { LignePanier } from "./types";
let panier: LignePanier[] = texteVersPanier(
  localStorage.getItem("panier") ?? "[]"
);
let triActuel: Tri = "aucun";
let codePromo = "";

import {
  ajouterAuPanier,
  retirerDuPanier,
  nombreArticles,
  changerQuantite,
  quantiteDans,
  codeValide,
  resumeCommande,
  CODE_PROMO,
  TAUX_REMISE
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
const filtreTri = trouver<HTMLSelectElement>("#tri");
const formulairePromo = trouver<HTMLFormElement>(
  "#formulaire-promo"
);

const champCodePromo = trouver<HTMLInputElement>("#code-promo");

const messagePromo = trouver<HTMLParagraphElement>("#message-promo");

const zoneSousTotal = trouver<HTMLElement>("#sous-total");

const zoneRemise = trouver<HTMLElement>("#remise");

const zoneLivraison = trouver<HTMLElement>("#livraison");

                      // ==============fonction creerCarte===========

function creerCarte(produit: Produit): HTMLElement {
  const article = document.createElement("article");
  article.className = "carte";

  const titre = document.createElement("h3");
  titre.textContent = produit.nom;

  const prix = document.createElement("p");
  prix.className = "prix";
  prix.textContent = formatPrix(produit.prix);

  const quantite = quantiteDans(panier, produit.id);
  const reste = produit.stock - quantite;

  const stock = document.createElement("p");

  if (produit.stock === 0) {
    stock.textContent = "Rupture de stock";
  } else if (reste === 0) {
    stock.textContent = "Tout le stock est dans votre panier";
  } else if (reste <= 3) {
    stock.textContent = `Plus que ${reste} disponible(s)`;
  } else {
    stock.textContent = `En stock : ${produit.stock}`;
  }

  const bouton = document.createElement("button");
  bouton.type = "button";

  if (produit.stock === 0) {
    bouton.textContent = "Épuisé";
    bouton.disabled = true;
  } else if (reste === 0) {
    bouton.textContent = "Stock atteint";
    bouton.disabled = true;
  } else {
    bouton.textContent = "Ajouter au panier";
  }

  bouton.addEventListener("click", () => {
    panier = ajouterAuPanier(panier, produit);
    afficherPanier();
    afficherCatalogue();
  });

  article.append(titre, prix, stock, bouton);

  return article;
}

function produitsAffiches(): Produit[] {
  const recherche = champRecherche.value.trim().toLowerCase();
  const categorie = filtreCategorie.value;

  const produits = catalogue.filter((produit) => {
    const correspondCategorie =
      categorie === "toutes" || produit.categorie === categorie;

    const correspondRecherche =
      produit.nom.toLowerCase().includes(recherche);

    return correspondCategorie && correspondRecherche;
  });

  return trierProduits(produits, triActuel);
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

  const boutonMoins = document.createElement("button");
  boutonMoins.type = "button";
  boutonMoins.textContent = "-";

  boutonMoins.addEventListener("click", () => {
    panier = changerQuantite(panier, ligne.produit.id, -1);
    afficherPanier();
    afficherCatalogue();
  });

  const quantite = document.createElement("span");
  quantite.textContent = String(ligne.quantite);

  const boutonPlus = document.createElement("button");
  boutonPlus.type = "button";
  boutonPlus.textContent = "+";
  boutonPlus.disabled = ligne.quantite >= ligne.produit.stock;

  boutonPlus.addEventListener("click", () => {
    panier = changerQuantite(panier, ligne.produit.id, 1);
    afficherPanier();
    afficherCatalogue();
  });

  const nom = document.createElement("span");
  nom.textContent = ligne.produit.nom;

  const prix = document.createElement("span");
  prix.textContent = formatPrix(
    ligne.produit.prix * ligne.quantite
  );

  const boutonRetirer = document.createElement("button");
  boutonRetirer.type = "button";
  boutonRetirer.textContent = "Retirer";

  boutonRetirer.addEventListener("click", () => {
    panier = retirerDuPanier(panier, ligne.produit.id);
    afficherPanier();
    afficherCatalogue();
  });

  li.append(
    boutonMoins,
    quantite,
    boutonPlus,
    nom,
    prix,
    boutonRetirer
  );

  return li;
}

function afficherPanier(): void {
  localStorage.setItem("panier", panierVersTexte(panier));
  const panierEstVide = panier.length === 0;

  messagePanierVide.hidden = !panierEstVide;
  boutonViderPanier.disabled = panierEstVide;

  if (panierEstVide) {
    listePanier.replaceChildren();
  } else {
    listePanier.replaceChildren(...panier.map(creerLignePanier));
  }

  const resume = resumeCommande(panier, codePromo);

zoneSousTotal.textContent = formatPrix(resume.sousTotal);

zoneRemise.textContent = formatPrix(resume.remise);

zoneLivraison.textContent =
  resume.livraison === 0
    ? "Offerte"
    : formatPrix(resume.livraison);

zoneTotal.textContent = formatPrix(resume.total);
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
filtreTri.addEventListener("change", () => {
  const valeur = filtreTri.value;

  if (estTri(valeur)) {
    triActuel = valeur;
    afficherCatalogue();
  }
});

formulairePromo.addEventListener("submit", (event) => {
  event.preventDefault();

  const code = champCodePromo.value;

  if (codeValide(code)) {
    codePromo = code;

    messagePromo.textContent =
      `Code ${CODE_PROMO} appliqué : ${TAUX_REMISE} % de remise.`;
  } else {
    codePromo = "";
    messagePromo.textContent = "Code inconnu.";
  }

  afficherPanier();
});

afficherCatalogue();
afficherPanier();
