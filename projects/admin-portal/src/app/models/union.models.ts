export interface Union {
    id: string;
    code: string;
    intitule: string;
    abreviation?: string;
    regionId: string;
    region?: Region; // Objet région complet retourné par le backend
    federationId?: string;
    federation?: FederationSummary; // Objet fédération complet retourné par le backend
    telephone?: string;
    email?: string;
    adresse?: string;
    statut: boolean;
    description?: string;
    estAgree?: boolean;
    numeroImmatriculation?: string;
    numeroArrete?: string;
    createdAt?: string;
    updatedAt?: string;
}

export interface CreateUnionDto {
    code: string;
    intitule: string;
    abreviation?: string;
    regionId: string;
    federationId?: string;
    telephone?: string;
    email?: string;
    adresse?: string;
    description?: string;
    estAgree?: boolean;
    numeroImmatriculation?: string;
    numeroArrete?: string;
}

export interface UpdateUnionDto {
    intitule: string;
    abreviation?: string;
    regionId: string;
    federationId?: string;
    telephone?: string;
    email?: string;
    adresse?: string;
    description?: string;
    estAgree?: boolean;
    numeroImmatriculation?: string;
    numeroArrete?: string;
}

export interface Region {
    id: string;
    nom: string;
    chefLieu: string;
    createdAt?: string;
    updatedAt?: string;
}

export interface FederationSummary {
    id: string;
    code: string;
    nom: string;
    sigle?: string;
}

export interface PagedResponse<T> {
    content: T[];
    page: {
        number: number;
        size: number;
        totalElements: number;
        totalPages: number;
    };
}
