export interface Province {
    id: string;
    nom: string;
    code: string;
    region: {
        id: string;
        nom: string;
    };
    createdAt?: string;
    updatedAt?: string;
}

export interface CreateProvinceDto {
    nom: string;
    code: string;
    region_id: string;
}

export interface UpdateProvinceDto {
    nom: string;
    code: string;
    region_id: string;
}
