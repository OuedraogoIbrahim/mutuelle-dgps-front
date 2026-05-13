/**
 * Modèle pour une convention entre mutuelle et centre de santé
 */
export interface Convention {
    id: string;
    reference: string;
    dateDebut: string;
    tauxCouverture: number;
    estActif: boolean;
    delaiContractuel?: number;
    fichierConvention?: string | null;
    mutuelle: MutuelleInfo;
    centresSante: CentreSanteInfo[];
    createdAt: string;
    updatedAt?: string;
}

/**
 * Convention dans la liste paginée (version simplifiée)
 */
export interface ConventionListItem {
    id: string;
    reference: string;
    dateDebut: string;
    tauxCouverture: number;
    estActif: boolean;
    delaiContractuel?: number;
    hasDocument: boolean;
    mutuelle: MutuelleSummary;
    centresSante?: CentreSanteInfo[];
    createdAt: string;
}

/**
 * Informations de la mutuelle dans une convention
 */
export interface MutuelleInfo {
    id: string;
    nom: string;
    code: string;
    telephone?: string;
    email?: string;
    adresse?: string;
}

/**
 * Informations du centre de santé dans une convention
 */
export interface CentreSanteInfo {
    id: string;
    nom: string;
    code: string;
    type: string;
    telephone?: string;
    email?: string;
    adresse?: string;
    dateAssociation: string;
}

/**
 * Résumé de la mutuelle dans la liste
 */
export interface MutuelleSummary {
    id: string;
    nom: string;
    code: string;
}

/**
 * Réponse paginée pour la liste des conventions
 */
export interface ConventionPageResponse {
    conventions: ConventionListItem[];
    currentPage: number;
    totalItems: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
}

/**
 * Paramètres de recherche pour les conventions
 */
export interface ConventionSearchParams {
    page?: number;
    size?: number;
    sortBy?: 'createdAt' | 'reference' | 'dateDebut' | 'tauxCouverture';
    sortDir?: 'asc' | 'desc';
    mutuelleId?: string;
    centreSanteId?: string;
    dateDebut?: string;
}
