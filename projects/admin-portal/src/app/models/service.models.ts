export type ServiceStatut = 'ACTIVE' | 'INACTIVE';

export interface Service {
    id: string;
    code: string;
    libelle: string;
    categorieId: string;
    categorieCode: string;
    description?: string;
    statut: ServiceStatut;
    createdAt: string;
    updatedAt: string;
}

export interface CreateServiceDto {
    code: string;
    libelle: string;
    categorieId: string;
    description?: string;
}

export interface UpdateServiceDto {
    libelle?: string;
    categorieId?: string;
    description?: string;
}

export interface PagedServicesResponse {
    content: Service[];
    pageable: {
        pageNumber: number;
        pageSize: number;
        offset: number;
    };
    totalPages: number;
    totalElements: number;
    last: boolean;
    size: number;
    number: number;
    numberOfElements: number;
    first: boolean;
    empty: boolean;
}

export interface DeleteServiceResponse {
    success: boolean;
    message: string;
}
