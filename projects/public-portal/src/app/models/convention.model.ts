/**
 * Modèles pour les conventions Union - Centre de Santé
 * API: /api/v1/union/conventions
 * Retour API: https://localhost:8080/api/v1/union/conventions
 */

export interface CentreSante {
  id: string;
  nom: string;
  code: string;
  type: string;  // HOPITAL, CLINIQUE, CSPS, etc.
  adresse?: string;
  telephone?: string;
  email?: string;
}

export interface Federation {
  id: string;
  nom: string;
  code: string;
  abbreviation?: string;
}

export type ConventionType = 'CENTRE_SANTE' | 'FEDERATION';

export interface ConventionUnionRequest {
  reference?: string;                    // Optional
  dateDebut: string;                     // Required, format: yyyy-MM-dd
  type: ConventionType;                  // NOUVEAU - Obligatoire: CENTRE_SANTE ou FEDERATION
  centresSanteIds?: string[];            // Optionnel si type=FEDERATION
  federationIds?: string[];              // NOUVEAU - Optionnel si type=CENTRE_SANTE
}

export interface ConventionUnionResponse {
  id: string;
  reference?: string;
  dateDebut: string;                     // format: yyyy-MM-dd
  type: ConventionType;                  // NOUVEAU
  fichierConvention?: string;            // URL du fichier uploadé
  estActif: boolean;
  unionId: string;
  unionNom: string;
  centresSante?: CentreSante[];          // Présent si type=CENTRE_SANTE
  federations?: Federation[];            // NOUVEAU - Présent si type=FEDERATION
  createdAt: string;                     // ISO format
  updatedAt: string;                     // ISO format
}

export interface ConventionListResponse {
  content: ConventionUnionResponse[];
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
  size: number;
  number: number;
  sort: {
    empty: boolean;
    sorted: boolean;
    unsorted: boolean;
  };
  first: boolean;
  numberOfElements: number;
  empty: boolean;
}

export interface CentresSanteListResponse {
  success: boolean;
  message: string;
  count: number;
  data: CentreSante[];
}

export interface ApiErrorResponse {
  timestamp: string;
  status: number;
  message: string;
}
