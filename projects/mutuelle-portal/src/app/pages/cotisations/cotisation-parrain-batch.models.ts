// Modèles pour l'API batch cotisation parrain

export interface CotisationParrainRequestItem {
  adherentId: string | null;
  personneAChargeId: string | null;
  dateCotisation: string;
  periodeObservation: number;
  parrainId: string;
  montantPaye: number;
  packId?: string | null;
}

export interface CotisationParrainBatchRequest {
  cotisations: CotisationParrainRequestItem[];
}

export interface CotisationParrainCreated {
  id: string;
  adherentNom: string;
  adherentPrenom?: string;
  personneAChargeNom?: string;
  personneAChargePrenom?: string;
  parrainNom: string;
  datePaiement: string;
  dateDebutSoins: string;
  montantCotisation: number;
  montantPaye: number;
  fraisSupplementaires?: number;
  fraisSupplementairesAppliques?: boolean;
  nombreMaxMembres?: number;
  nombreMembresPrisEnCompte?: number;
  statut: string;
  annee: number;
}

export interface CotisationParrainError {
  index: number;
  adherentId: string | null;
  personneAChargeId: string | null;
  raison: string;
}

export interface CotisationParrainBatchStatistiques {
  totalSoumis: number;
  cotisationsCreees: number;
  cotisationsEchouees: number;
}

export interface CotisationParrainBatchResponse {
  success: boolean;
  message: string;
  data: CotisationParrainCreated[];
  erreurs: CotisationParrainError[];
  statistiques: CotisationParrainBatchStatistiques;
}
