import type { Produit, Tri } from "./types";

const formateur = new Intl.NumberFormat("fr-SN", {
  style: "currency",
  currency: "XOF",
});

export function formatPrix(montant: number): string {
  return formateur.format(montant);
}

export function trierProduits(
  produits: Produit[],
  tri: Tri
): Produit[] {
  const copie = [...produits];

  switch (tri) {
    case "prix-croissant":
      return copie.sort((a, b) => a.prix - b.prix);

    case "prix-decroissant":
      return copie.sort((a, b) => b.prix - a.prix);

    case "nom":
      return copie.sort((a, b) => a.nom.localeCompare(b.nom));

    default:
      return copie;
  }
}

export function estTri(valeur: string): valeur is Tri {
  return [
    "aucun",
    "prix-croissant",
    "prix-decroissant",
    "nom",
  ].includes(valeur);
}