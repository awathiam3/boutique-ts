import type { Produit, LignePanier } from "./types";

            //  ===============function ajouterAuPanier==========
// =============== quantiteDans ==============

export function quantiteDans(
  panier: LignePanier[],
  idProduit: number
): number {
  return panier.reduce(
    (total, ligne) =>
      ligne.produit.id === idProduit
        ? total + ligne.quantite
        : total,
    0
  );
}

// =============== ajouterAuPanier ==============

export function ajouterAuPanier(
  panier: LignePanier[],
  produit: Produit
): LignePanier[] {

  const quantite = quantiteDans(panier, produit.id);

  if (quantite >= produit.stock) {
    return panier;
  }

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
  ecart: number
): LignePanier[] {
  return panier
    .map((ligne) =>
      ligne.produit.id === id
        ? {
            ...ligne,
            quantite: Math.max(
              0,
              Math.min(
                ligne.quantite + ecart,
                ligne.produit.stock
              )
            )
          }
        : ligne
    )
    .filter((ligne) => ligne.quantite > 0);
}
