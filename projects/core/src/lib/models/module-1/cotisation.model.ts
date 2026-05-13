/**
 * Modèle : Cotisation
 * Montant périodique à payer pour maintenir l'adhésion
 */
export interface Cotisation {
  id: string;
  adhesionId: string;
  montant: number;
  periodicite: 'MENSUELLE' | 'TRIMESTRIELLE' | 'SEMESTRIELLE' | 'ANNUELLE';
  dateEcheance: Date;
  dateDebut: Date;
  dateFin: Date;
  statut: 'DUE' | 'PAYEE' | 'PAYEE_PARTIELLEMENT' | 'EN_RETARD' | 'SUSPENDUE';
  datePayement?: Date;
  montantPayé?: number;
  modePayement?: 'ESPECE' | 'VIREMENT' | 'MOBILE_MONEY' | 'CHEQUE';
  createdAt: Date;
  updatedAt: Date;
  createdBy?: string;
  updatedBy?: string;

  // Relations
  adhesion?: any; // Adhesion
}

/**
 * DTO pour la création d'une cotisation
 */
export interface CreateCotisationDto {
  adhesionId: string;
  montant: number;
  periodicite: 'MENSUELLE' | 'TRIMESTRIELLE' | 'SEMESTRIELLE' | 'ANNUELLE';
  dateEcheance: Date;
}

/**
 * DTO pour la mise à jour du statut de cotisation
 */
export interface UpdateCotisationStatutDto {
  statut: 'DUE' | 'PAYEE' | 'PAYEE_PARTIELLEMENT' | 'EN_RETARD' | 'SUSPENDUE';
  montantPayé?: number;
  modePayement?: 'ESPECE' | 'VIREMENT' | 'MOBILE_MONEY' | 'CHEQUE';
  datePayement?: Date;
}
