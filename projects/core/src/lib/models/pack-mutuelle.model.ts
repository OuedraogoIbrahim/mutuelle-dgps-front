export interface PackMutuelle {
  id: string;
  libelle: string;
  description: string | null;
  prix: number;
  mutuelleId: string;
  statut: 'ACTIVE' | 'INACTIVE';
  createdAt: string;
  updatedAt: string;
}

export interface CreatePackRequest {
  libelle: string;
  description?: string;
  prix: number;
}

export interface UpdatePackRequest {
  libelle?: string;
  description?: string;
  prix?: number;
}

export interface PagedPacksResponse {
  content: PackMutuelle[];
  page: {
    number: number;
    size: number;
    totalElements: number;
    totalPages: number;
  };
}
