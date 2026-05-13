/**
 * Modèle représentant une cotisation dans le système.
 */
export interface Cotisation {
  id: string;
  adherentId: string | null;
  adherentMatricule: string | null;
  adherentNom: string | null;
  adherentPrenom: string | null;
  personneAChargeId: string | null;
  personneAChargeNom: string | null;
  personneAChargePrenom: string | null;
  systemeAdhesionId: string;
  systemeAdhesionNom: string;
  annee: number;
  montantCotisation: number;
  montantPaye: number | null;
  datePaiement: string | null;
  dateDebutSoins?: string | null;
  statut: 'EN_ATTENTE' | 'PAYEE' | 'EN_RETARD' | 'ANNULEE' | 'EXONEREE';
  methodePaiement: 'ESPECES' | 'MOBILE_MONEY' | 'VIREMENT' | 'CHEQUE' | null;
  referencePaiement: string | null;
  parrainId?: string | null;
  parrainNom?: string | null;
  packId?: string | null;
  packNom?: string | null;
  estStandard?: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * Données pour créer une nouvelle cotisation.
 */
export interface CreateCotisationRequest {
  adherentId?: string | null;
  personneAChargeId?: string | null;
  annee: number;
  montantPaye?: number | null;
  datePaiement?: string | null;
  methodePaiement?: 'ESPECES' | 'MOBILE_MONEY' | 'VIREMENT' | 'CHEQUE' | null;
  referencePaiement?: string | null;
}

/**
 * Réponse paginée des cotisations.
 */
export interface PagedCotisationsResponse {
  content: Cotisation[];
  page: {
    totalPages: number;
    totalElements: number;
    size: number;
    number: number;
  };
  pageable: {
    pageNumber: number;
    pageSize: number;
    sort: {
      empty: boolean;
      sorted: boolean;
      unsorted: boolean;
    };
  };
  last: boolean;
  first: boolean;
  numberOfElements: number;
  empty: boolean;
}
