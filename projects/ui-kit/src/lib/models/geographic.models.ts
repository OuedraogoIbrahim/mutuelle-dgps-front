export interface RegionDto {
    id?: string;
    nom: string;
    active?: boolean;
}

export interface ProvinceDto {
    id?: string;
    nom: string;
    regionId: string;
    active?: boolean;
}

export interface CommuneDto {
    id?: string;
    nom: string;
    type: string;
    provinceId: string;
    active?: boolean;
}
