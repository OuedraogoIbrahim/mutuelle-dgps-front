/**
 * Modèle : Type de Soin
 * Catégorie de services de santé (Ambulatoire, Hospitalisation, Maternité, Évacuation)
 */
export interface TypeSoin {
  id: string;
  code: string;
  libelle: string;
  description?: string;
  ordre?: number;
  actif: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * DTO pour la création d'un type de soin
 */
export interface CreateTypeSoinDto {
  code: string;
  libelle: string;
  description?: string;
  ordre?: number;
  actif: boolean;
}

/**
 * DTO pour la mise à jour d'un type de soin
 */
export interface UpdateTypeSoinDto extends Partial<CreateTypeSoinDto> {}
