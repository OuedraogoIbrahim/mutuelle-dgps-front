/**
 * Convention Union - Centre de Santé
 */

export interface ConventionUnionCentreSanteResponse {
  id: string;
  reference: string;
  dateDebut: string;
  fichierConvention: string | null;
  estActif: boolean;
  unionId: string;
  unionNom: string;
  createdAt: string;
  updatedAt: string;
}

export interface ConventionUnionListResponse {
  success: boolean;
  message: string;
  data: ConventionUnionCentreSanteResponse[];
  currentPage: number;
  totalItems: number;
  totalPages: number;
  pageSize: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

export interface ConventionUnionFilters {
  reference?: string;
  unionId?: string;
  dateDebutMin?: string;
  dateDebutMax?: string;
  estActif?: boolean;
  page?: number;
  size?: number;
  sort?: string;
}
