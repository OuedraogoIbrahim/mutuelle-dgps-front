/**
 * Modèles : Référentiels Géographiques
 * Basé sur DATABASE_MODEL.md
 */

/**
 * Modèle : Région
 */
export interface Region {
  id: string;
  code: string;
  nom: string;
  chef_lieu?: string;
  actif: boolean;
  created_at: Date;
  updated_at: Date;
}

/**
 * Modèle : Province
 */
export interface Province {
  id: string;
  region_id: string;
  region?: Region;
  code: string;
  nom: string;
  chef_lieu?: string;
  actif: boolean;
  created_at: Date;
  updated_at: Date;
}

/**
 * Modèle : Commune
 */
export interface Commune {
  id: string;
  province_id: string;
  province?: Province;
  code: string;
  nom: string;
  type: 'URBAINE' | 'RURALE';
  actif: boolean;
  created_at: Date;
  updated_at: Date;
}

/**
 * Modèle : Localité
 */
export interface Localite {
  id: string;
  commune_id: string;
  commune?: Commune;
  nom: string;
  type?: 'VILLAGE' | 'SECTEUR' | 'QUARTIER';
  actif: boolean;
  created_at: Date;
  updated_at: Date;
}

/**
 * DTOs pour création
 */
export interface CreateRegionDto {
  code: string;
  nom: string;
  chef_lieu?: string;
  actif?: boolean;
}

export interface CreateProvinceDto {
  region_id: string;
  code: string;
  nom: string;
  chef_lieu?: string;
  actif?: boolean;
}

export interface CreateCommuneDto {
  province_id: string;
  code: string;
  nom: string;
  type: 'URBAINE' | 'RURALE';
  actif?: boolean;
}

export interface CreateLocaliteDto {
  commune_id: string;
  nom: string;
  type?: 'VILLAGE' | 'SECTEUR' | 'QUARTIER';
  actif?: boolean;
}

/**
 * DTOs pour mise à jour
 */
export interface UpdateRegionDto extends Partial<CreateRegionDto> {}
export interface UpdateProvinceDto extends Partial<CreateProvinceDto> {}
export interface UpdateCommuneDto extends Partial<CreateCommuneDto> {}
export interface UpdateLocaliteDto extends Partial<CreateLocaliteDto> {}
