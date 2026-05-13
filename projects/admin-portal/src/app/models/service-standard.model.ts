export type StatutService = 'ACTIVE' | 'INACTIVE';

export interface ServiceStandard {
    id: string;
    code: string;
    libelle: string;
    description?: string;
    estStandard: boolean;
    typeServiceId: string;
    typeServiceLibelle?: string;
    statut: StatutService;
    createdAt: string;
    updatedAt: string;
}

export interface CreateServiceStandardRequest {
    // code: string; // Généré automatiquement par le backend
    libelle: string;
    description?: string;
    typeServiceId?: string; // Optionnel temporairement
    statut?: StatutService;
}

export interface UpdateServiceStandardRequest {
    // code: string; // Généré automatiquement, non modifiable
    libelle: string;
    description?: string;
    typeServiceId?: string; // Optionnel temporairement
    statut: StatutService;
}

export interface ServiceStandardPageResponse {
    content: ServiceStandard[];
    pageable: {
        pageNumber: number;
        pageSize: number;
        sort: {
            sorted: boolean;
            unsorted: boolean;
            empty: boolean;
        };
    };
    totalPages: number;
    totalElements: number;
    last: boolean;
    first: boolean;
    size: number;
    number: number;
    numberOfElements: number;
}
