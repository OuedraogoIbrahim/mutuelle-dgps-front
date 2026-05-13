/**
 * Modèles pour la comptabilité
 */

export interface NatureOperationResponse {
  id: number;
  code: string;
  intitule: string;
  sens: 'RECETTE' | 'DEPENSE';
  description?: string;
  estActif: boolean;
}

export interface OperationResponse {
  id: string;
  mutuelleId: string;
  dateOperation: string; // YYYY-MM-DD
  libelle: string;
  nature: NatureOperationResponse;
  montant: number;
  sens: 'RECETTE' | 'DEPENSE';
  codeComptable: string;
  referenceExterne?: string;
  description?: string;
  createdAt: string; // ISO format datetime
  updatedAt: string; // ISO format datetime
}

export interface OperationRequest {
  dateOperation: string; // YYYY-MM-DD
  libelle: string;
  natureId: number;
  montant: number;
  referenceExterne?: string;
  description?: string;
}

export interface OperationListResponse {
  data: OperationResponse[];
  currentPage: number;
  totalItems: number;
  totalPages: number;
  success: boolean;
}

export interface OperationListResponsePaginated {
  content: OperationResponse[];
  pageable: {
    pageNumber: number;
    pageSize: number;
    sort: {
      empty: boolean;
      sorted: boolean;
      unsorted: boolean;
    };
  };
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
  number: number;
  size: number;
  numberOfElements: number;
}

export interface OperationFilterRequest {
  dateDebut?: string; // YYYY-MM-DD
  dateFin?: string; // YYYY-MM-DD
  type?: 'RECETTE' | 'DEPENSE';
  page?: number;
  size?: number;
  sort?: string;
}

export interface OperationStatistiques {
  totalRecettes: number;
  totalDepenses: number;
  solde: number;
  nombreOperations: number;
  operationsRecette: number;
  operationsDepense: number;
  moyenneMontant?: number;
}

export interface ValidationErrorResponse {
  timestamp: string;
  status: number;
  message: string;
  errors: Record<string, string>;
}
