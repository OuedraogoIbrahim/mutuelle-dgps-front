/**
 * Modèle : Type de Centre de Santé
 * Catégorie de structure de santé (CSPS, CMA, CHU, Clinique privée, etc.)
 */
export interface TypeCentreSante {
  id: string;
  code: string;
  libelle: string;
  description?: string;
  niveau: 'PRIMAIRE' | 'SECONDAIRE' | 'TERTIAIRE';
  actif: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * DTO pour la création d'un type de centre de santé
 */
export interface CreateTypeCentreSanteDto {
  code: string;
  libelle: string;
  description?: string;
  niveau: 'PRIMAIRE' | 'SECONDAIRE' | 'TERTIAIRE';
  actif: boolean;
}

/**
 * DTO pour la mise à jour d'un type de centre de santé
 */
export interface UpdateTypeCentreSanteDto extends Partial<CreateTypeCentreSanteDto> {}
