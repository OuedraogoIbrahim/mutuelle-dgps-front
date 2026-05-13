export interface Region {
    id: string;
    code: string;
    nom: string;
    createdAt?: string;
    updatedAt?: string;
}

export interface CreateRegionDto {
    code: string;
    nom: string;
}

export interface UpdateRegionDto {
    code: string;
    nom: string;
}
