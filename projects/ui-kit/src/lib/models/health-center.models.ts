export interface HealthCenter {
    id?: string;
    nom: string;
    contact: string;
    latitude?: number;
    longitude?: number;
    typeId: string;
    communeId: string;
    active: boolean;
}

export interface HealthCenterType {
    id?: string;
    code: string;
    libelle: string;
    active: boolean;
}

export interface CreateHealthCenterRequest {
    nom: string;
    contact: string;
    latitude?: number;
    longitude?: number;
    typeId: string;
    communeId: string;
    active: boolean;
}

export interface UpdateHealthCenterRequest {
    nom: string;
    contact: string;
    latitude?: number;
    longitude?: number;
    typeId: string;
    communeId: string;
    active: boolean;
}
