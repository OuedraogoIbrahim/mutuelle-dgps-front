export interface TypeServiceMutuelle {
  id: string;
  code: string;
  libelle: string;
  mutuelleId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTypeServiceRequest {
  libelle: string;
}

export interface UpdateTypeServiceRequest {
  libelle: string;
}

export interface PagedTypesServiceResponse {
  content: TypeServiceMutuelle[];
  page: {
    number: number;
    size: number;
    totalElements: number;
    totalPages: number;
  };
}

export interface ApiResponse<T> {
  data: T;
  success: boolean;
}
