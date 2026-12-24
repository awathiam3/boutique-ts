import type { Produit, LignePanier } from "./types";

            //  ===============function ajouterAuPanier==========
export function ajouterAuPanier(
  panier: LignePanier[],
  produit: Produit
): LignePanier[] {
  const existe = panier.some(
    (ligne) => ligne.produit.id === produit.id
  );

  if (!existe) {
    return [...panier, { produit, quantite: 1 }];
  }

  return panier.map((ligne) =>
    ligne.produit.id === produit.id
      ? { ...ligne, quantite: ligne.quantite + 1 }
      : ligne
  );
}

            // ===============retirerDuPanier==============
export function retirerDuPanier(
  panier: LignePanier[],
  id: number
): LignePanier[] {
  return panier.filter((ligne) => ligne.produit.id !== id);
}

        //   ============nombreArticles==============
export function nombreArticles(panier: LignePanier[]): number {
  return panier.reduce(
    (total, ligne) => total + ligne.quantite,
    0
  );
}

            //  =============== totalPanier===========
export function totalPanier(panier: LignePanier[]): number {
  return panier.reduce(
    (total, ligne) => total + ligne.produit.prix * ligne.quantite,
    0
  );
}
export function changerQuantite(
  panier: LignePanier[],
  id: number,
  changement: number
): LignePanier[] {
  return panier
    .map((ligne) =>
      ligne.produit.id === id
        ? { ...ligne, quantite: ligne.quantite + changement }
        : ligne
    )
    .filter((ligne) => ligne.quantite > 0);
}