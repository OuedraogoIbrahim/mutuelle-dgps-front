export interface SystemeAdhesion {
  id: string;
  code: string;
  libelle: string;
  description?: string;
  nombreMaxMembres: number;
  montantAdhesion: number;
  montantCotisation: number;  // TODO: Sera utilisé ultérieurement
  coutPersonneSupplementaire?: number;
  statut: 'ACTIF' | 'INACTIF';
  mutuelleId: string;
  mutuelleDenomination?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateSystemeAdhesionRequest {
  libelle: string;
  description?: string;
  nombreMaxMembres: number;
  montantAdhesion: number;
  montantCotisation?: number;  // Temporairement optionnel
  coutPersonneSupplementaire?: number;
  statut?: 'ACTIF' | 'INACTIF';
}

export interface UpdateSystemeAdhesionRequest {
  libelle?: string;
  description?: string;
  nombreMaxMembres?: number;
  montantAdhesion?: number;
  montantCotisation?: number;
  coutPersonneSupplementaire?: number;
  statut?: 'ACTIF' | 'INACTIF';
}

export interface PagedSystemesAdhesionResponse {
  content: SystemeAdhesion[];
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
      sorted: boolean;
      unsorted: boolean;
      empty: boolean;
    };
  };
  last: boolean;
  first: boolean;
  numberOfElements: number;
  empty: boolean;
}
