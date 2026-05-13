/**
 * Modèles pour l'API publique des mutuelles
 * Pas d'authentification requise - retourne uniquement les mutuelles ACTIVES
 */

/**
 * Type de mutuelle pour l'API publique
 */
export enum PublicTypeMutuelle {
  COMMUNAUTAIRE = 'COMMUNAUTAIRE',
  INITIATIVE_MUTUALISTE = 'INITIATIVE_MUTUALISTE'
}

/**
 * Statut de mutuelle (seules les ACTIVE sont retournées par l'API publique)
 */
export enum StatutMutuelle {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDUE = 'SUSPENDUE'
}

/**
 * DTO public d'une mutuelle
 * Correspond à la réponse de GET /api/public/mutuelles/{id}
 */
export interface PublicMutuelleDTO {
  id: string;
  code: string;
  nom: string;
  abbreviation?: string;
  mail?: string;
  adresse?: string;
  telephone?: string;
  siteWeb?: string;
  type: PublicTypeMutuelle;
  statut: StatutMutuelle;
  estAgreee: boolean;
  montantCotisation: number;
  regionNom?: string;
  provinceNom?: string;
  communeNom?: string;
  unionNom?: string;
}

/**
 * Réponse paginée de l'API Spring
 */
export interface MutuellePage {
  content: PublicMutuelleDTO[];
  page: {
    number: number;
    size: number;
    totalElements: number;
    totalPages: number;
  };
}

/**
 * Filtres disponibles pour la recherche de mutuelles
 */
export interface MutuelleFilters {
  page?: number;
  size?: number;
  nom?: string;
  unionId?: string;
  regionId?: string;
  provinceId?: string;
  communeId?: string;
  federationId?: string;
  type?: PublicTypeMutuelle;
  agreee?: boolean;
  structureAccompagnementId?: string;
}

/**
 * Réponse du total de mutuelles actives
 */
export interface MutuelleTotalResponse {
  total: number;
}
