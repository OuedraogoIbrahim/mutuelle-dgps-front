export interface StructureAccompagnement {
  id: string;
  raisonSociale: string;
  sigle: string;
  telephone: string;
  adresse: string;
  mail: string;
  nomResponsable?: string;
  prenomResponsable?: string;
  telephoneResponsable?: string;
  statut: 'ACTIVE' | 'INACTIVE';
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateStructureAccompagnementDto {
  raisonSociale: string;
  sigle: string;
  telephone: string;
  adresse: string;
  mail: string;
  nomResponsable?: string;
  prenomResponsable?: string;
  telephoneResponsable?: string;
}

export interface UpdateStructureAccompagnementDto {
  raisonSociale?: string;
  sigle?: string;
  telephone?: string;
  adresse?: string;
  mail?: string;
  nomResponsable?: string;
  prenomResponsable?: string;
  telephoneResponsable?: string;
}

export interface PagedResponse<T> {
  content: T[];
  pageable: {
    pageNumber: number;
    pageSize: number;
    offset: number;
    paged: boolean;
  };
  totalElements: number;
  totalPages: number;
  last: boolean;
  size: number;
  number: number;
  first: boolean;
  numberOfElements: number;
  empty: boolean;
}
