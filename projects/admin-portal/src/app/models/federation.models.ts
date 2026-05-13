export type StatutStructure = 'ACTIF' | 'INACTIF' | 'SUSPENDU';

export interface Federation {
    id: string;
    code: string;
    nom: string;
    sigle?: string;
    adresse?: string;
    siege?: string;
    telephone?: string;
    email?: string;
    dateCreation: string; // ISO date string
    description?: string;
    nomPresident?: string;
    prenomPresident?: string;
    telephonePresident?: string;
    estAgree?: boolean;
    numeroImmatriculation?: string;
    numeroArrete?: string;
}

export interface CreateFederationDto {
    code: string;
    nom: string;
    sigle?: string;
    adresse?: string;
    siege?: string;
    telephone?: string;
    email?: string;
    dateCreation: string; // ISO date string (YYYY-MM-DD)
    description?: string;
    nomPresident?: string;
    prenomPresident?: string;
    telephonePresident?: string;
    estAgree?: boolean;
    numeroImmatriculation?: string;
    numeroArrete?: string;
}

export interface UpdateFederationDto {
    code?: string;
    nom?: string;
    sigle?: string;
    adresse?: string;
    siege?: string;
    telephone?: string;
    email?: string;
    dateCreation?: string;
    description?: string;
    nomPresident?: string;
    prenomPresident?: string;
    telephonePresident?: string;
    estAgree?: boolean;
    numeroImmatriculation?: string;
    numeroArrete?: string;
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
