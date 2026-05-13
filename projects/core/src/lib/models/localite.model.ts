/**
 * Modèle représentant une localité dans le système.
 */
export interface Localite {
  id: string;
  code: string;
  nom: string;
  mutuelleId: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Données pour créer une nouvelle localité.
 */
export interface CreateLocaliteRequest {
  nom: string;
}

/**
 * Données pour mettre à jour une localité existante.
 */
export interface UpdateLocaliteRequest {
  nom: string;
}

/**
 * Réponse paginée des localités.
 */
export interface PagedLocalitesResponse {
  content: Localite[];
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
    offset: number;
    paged: boolean;
    unpaged: boolean;
  };
  last: boolean;
  first: boolean;
  numberOfElements: number;
  empty: boolean;
}
