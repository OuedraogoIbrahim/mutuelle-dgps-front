export interface Commune {
  id: string;
  nom: string;
  code: string;
  province: {
    id: string;
    nom: string;
  } | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateCommuneDto {
  nom: string;
  code: string;
  province_id: string;
}

export interface UpdateCommuneDto {
  nom: string;
  code: string;
  province_id: string;
}

export interface PageInfo {
  size: number;
  number: number;
  totalElements: number;
  totalPages: number;
}

export interface PagedResponse<T> {
  content: T[];
  page: PageInfo;
}
