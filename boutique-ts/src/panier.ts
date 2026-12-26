import type { Produit, LignePanier, Resume } from "./types";
export const FRAIS_LIVRAISON = 2000;
export const CODE_PROMO = "TERANGA10";
export const SEUIL_LIVRAISON_GRATUITE = 30000;
export const TAUX_REMISE = 10;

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
export function codeValide(code: string): boolean {
  return code.trim().toUpperCase() === CODE_PROMO;
}
export function resumeCommande(
  panier: LignePanier[],
  code: string
): Resume {
  const sousTotal = totalPanier(panier);

  const remise = codeValide(code)
    ? Math.round(sousTotal * TAUX_REMISE / 100)
    : 0;

  const montantApresRemise = sousTotal - remise;

  const livraison =
    sousTotal === 0
      ? 0
      : montantApresRemise >= SEUIL_LIVRAISON_GRATUITE
        ? 0
        : FRAIS_LIVRAISON;

  const total = montantApresRemise + livraison;

  return {
    sousTotal,
    remise,
    livraison,
    total,
  };
}
