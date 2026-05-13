/**
 * Modèles pour la gestion des Conventions Inter-Mutuelles
 */

export interface ConventionIntermutuelle {
  id: string;
  mutuelle1Id: string;
  mutuelle1Nom: string;
  mutuelle2Id: string;
  mutuelle2Nom: string;
  dateSignature: string; // YYYY-MM-DD
  statut: 'ACTIVE' | 'INACTIVE';
  canModify: boolean;
  createurId: string;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}

export interface ConventionCreateRequest {
  mutuelleIds: string[];
  dateSignature: string; // YYYY-MM-DD
}

export interface ConventionCreateResponse {
  successes: Array<{
    conventionId: string;
    mutuellePartenaire: string;
  }>;
  failures: Array<{
    mutuelleId: string;
    reason: string;
  }>;
}

export interface ConventionUpdateRequest {
  dateSignature: string; // YYYY-MM-DD
}

export interface ConventionListResponse {
  content: ConventionIntermutuelle[];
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
  totalPages: number;
  totalElements: number;
  last: boolean;
  numberOfElements: number;
  first: boolean;
  empty: boolean;
}

export interface Mutuelle {
  id: string;
  nom: string;
  logo?: string;
  email?: string;
  telephone?: string;
  adresse?: string;
  statut: string;
}

export interface MutuellesListResponse {
  content: Mutuelle[];
  page: {
    pageNumber: number;
    pageSize: number;
    totalElements: number;
    totalPages: number;
  };
}
