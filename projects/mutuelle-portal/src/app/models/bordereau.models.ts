export interface Bordereau {
  id: string;
  reference: string;
  centreSante: CentreSante;
  mutuelle: Mutuelle;
  dateDebut: string;
  dateFin: string;
  statut: StatutBordereau;
  nombreActes: number;
  montantTotal: number;
  montantPaye: number;
  montantRestant: number;
  lignes: LigneBordereau[] | null;
  dateEnvoi: string;
  dateValidation: string | null;
  dateRejet: string | null;
  motifRejet: string | null;
  dateRemboursement: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LigneBordereau {
  id: string;
  beneficiaireId: string;
  beneficiaireNom: string;
  beneficiairePrenom: string;
  numeroCarte: string;
  nombreActes: number;
  montantTotal: number;
}

export interface CentreSante {
  id: string;
  nom: string;
  code: string;
}

export interface Mutuelle {
  id: string;
  nom: string;
  code: string;
}

export interface Paiement {
  id: string;
  montantPaye: number;
  datePaiement: string;
  modePaiement: string;
  referencePaiement: string | null;
  commentaire: string | null;
  createdByNom: string;
  createdAt: string;
}

export enum StatutBordereau {
  ENVOYE = 'ENVOYE',
  VALIDE = 'VALIDE',
  REJETE = 'REJETE',
  PARTIELLEMENT_PAYE = 'PARTIELLEMENT_PAYE',
  REMBOURSE = 'REMBOURSE'
}

export const STATUT_BORDEREAU_LABELS: Record<StatutBordereau, string> = {
  [StatutBordereau.ENVOYE]: 'En attente',
  [StatutBordereau.VALIDE]: 'Validé',
  [StatutBordereau.REJETE]: 'Rejeté',
  [StatutBordereau.PARTIELLEMENT_PAYE]: 'Partiellement payé',
  [StatutBordereau.REMBOURSE]: 'Remboursé'
};

export const STATUT_BORDEREAU_COLORS: Record<StatutBordereau, string> = {
  [StatutBordereau.ENVOYE]: 'bg-blue-100 text-blue-800',
  [StatutBordereau.VALIDE]: 'bg-green-100 text-green-800',
  [StatutBordereau.REJETE]: 'bg-red-100 text-red-800',
  [StatutBordereau.PARTIELLEMENT_PAYE]: 'bg-yellow-100 text-yellow-800',
  [StatutBordereau.REMBOURSE]: 'bg-purple-100 text-purple-800'
};

export const MODES_PAIEMENT = [
  { value: 'VIREMENT', label: 'Virement bancaire' },
  { value: 'CHEQUE', label: 'Chèque' },
  { value: 'ESPECES', label: 'Espèces' },
  { value: 'MOBILE_MONEY', label: 'Mobile Money' }
];

// Réponse pour la génération multiple de bordereaux
export interface CentreIgnore {
  centreSanteId: string;
  centreSanteNom: string;
  centreSanteCode: string;
  raison: string;
  bordereauExistantReference?: string;
  dateDebut: string;
  dateFin: string;
}

export interface StatistiquesGenerationMutuelle {
  total_centres_trouves: number;
  bordereaux_crees: number;
  centres_ignores: number;
  actes_traites: number;
  montant_total: number;
}

export interface GenerateBordereauMultipleResponse {
  success: boolean;
  message: string;
  data: Bordereau[];
  centres_ignores?: CentreIgnore[];
  statistiques?: StatistiquesGenerationMutuelle;
}

// Type union pour la réponse de génération
export type GenerateBordereauResponse = Bordereau | GenerateBordereauMultipleResponse;
