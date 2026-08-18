/**
 * Modèles pour le paiement batch de cotisations
 */

export interface CotisationBatchRequest {
  cotisations: CotisationRequestItem[];
}

export interface CotisationRequestItem {
  adherentId: string | null;
  personneAChargeId: string | null;
  dateCotisation: string;
  periodeObservation: number;
  parrainId?: string | null;
  packId?: string | null;
}

export interface CotisationBatchResponse {
  success: boolean;
  message: string;
  data: CotisationCreated[];
  erreurs: CotisationError[];
  statistiques: CotisationBatchStatistiques;
}

export interface CotisationCreated {
  id: string;
  adherentNom: string;
  adherentPrenom?: string;
  personneAChargeNom?: string;
  personneAChargePrenom?: string;
  datePaiement: string;
  dateDebutSoins: string;
  montantCotisation: number;
  montantPaye?: number;
  fraisSupplementaires?: number;
  fraisSupplementairesAppliques?: boolean;
  nombreMaxMembres?: number;
  nombreMembresPrisEnCompte?: number;
  statut: string;
  annee: number;
}

export interface CotisationError {
  index: number;
  adherentId: string | null;
  personneAChargeId: string | null;
  raison: string;
}

export interface CotisationBatchStatistiques {
  totalSoumis: number;
  cotisationsCreees: number;
  cotisationsEchouees: number;
}
