export interface CentreSante {
  id: string;
  nom: string;
  code: string;
}

export interface Mutuelle {
  id: string;
  nom: string;
  code?: string;
}

export enum StatutBordereau {
  BROUILLON = 'BROUILLON',
  ENVOYE = 'ENVOYE',
  VALIDE = 'VALIDE',
  REJETE = 'REJETE'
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
  delaiMoyenPaiement?: number;
  lignes?: LigneBordereau[] | null;
  dateEnvoi?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateBordereauRequest {
  mutuelleId: string | null;
  dateDebut: string;
  dateFin: string;
}

// Réponse pour la création multiple de bordereaux
export interface BordereauCreated {
  id: string;
  reference: string;
  mutuelleNom: string;
  dateDebut: string;
  dateFin: string;
  nombreActes: number;
  montantTotal: number;
  statut: string;
}

export interface MutuelleIgnoree {
  mutuelleNom: string;
  raison: string;
  bordereauExistantReference?: string;
}

export interface StatistiquesGeneration {
  total_mutuelles_trouvees: number;
  bordereaux_crees: number;
  mutuelles_ignorees: number;
  actes_traites: number;
  montant_total: number;
}

export interface CreateBordereauMultipleResponse {
  success: boolean;
  message: string;
  data: BordereauCreated[];
  mutuelles_ignorees?: MutuelleIgnoree[];
  statistiques?: StatistiquesGeneration;
}

// Type union pour la réponse de création
export type CreateBordereauResponse = Bordereau | CreateBordereauMultipleResponse;

export interface PagedResponse<T> {
  content: T[];
  pageable: {
    pageNumber: number;
    pageSize: number;
    sort: {
      sorted: boolean;
      unsorted: boolean;
      empty: boolean;
    };
  };
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
}

// Helper pour les labels
export const STATUT_BORDEREAU_LABELS: Record<StatutBordereau, string> = {
  [StatutBordereau.BROUILLON]: 'Brouillon',
  [StatutBordereau.ENVOYE]: 'Envoyé',
  [StatutBordereau.VALIDE]: 'Validé',
  [StatutBordereau.REJETE]: 'Rejeté'
};

export const STATUT_BORDEREAU_COLORS: Record<StatutBordereau, string> = {
  [StatutBordereau.BROUILLON]: 'secondary',
  [StatutBordereau.ENVOYE]: 'warning',
  [StatutBordereau.VALIDE]: 'success',
  [StatutBordereau.REJETE]: 'danger'
};
