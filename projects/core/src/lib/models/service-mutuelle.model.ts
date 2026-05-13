export interface ServiceMutuelle {
  id: string;
  code: string;
  libelle: string;
  description: string | null;
  estStandard: boolean;
  mutuelleId: string | null;
  statut: 'ACTIVE' | 'INACTIVE';
  derniereModification: string;
  createdAt: string;
  updatedAt?: string;
  typeServiceId: string | null;
  typeServiceCode: string | null;
  typeServiceLibelle: string | null;
  packId?: string | null;
  packNom?: string | null;
}

export interface ApiResponse<T> {
  data: T;
  success: boolean;
}

export interface CreateServiceRequest {
  code?: string;  // Généré automatiquement si non fourni
  libelle: string;
  description?: string;
  typeServiceId?: string;
  packId?: string;
}

export interface UpdateServiceRequest {
  libelle: string;
  description?: string;
  typeServiceId?: string;
  packId?: string;
}

export interface PagedServicesResponse {
  data: ServiceMutuelle[];
  currentPage: number;
  totalItems: number;
  totalPages: number;
  success: boolean;
}
