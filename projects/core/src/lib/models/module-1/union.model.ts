/**
 * Modèle : Union
 * Regroupement de mutuelles au niveau régional/provincial
 */
export interface Union {
  id: string;
  federationId?: string;
  code: string;
  nom: string;
  intitule?: string;
  sigle?: string;
  adresse?: string;
  siege?: string;
  telephone?: string;
  email?: string;
  statut: 'ACTIVE' | 'SUSPENDUE' | 'DISSOUTE';
  dateCreation: Date;
  dateAgrement?: Date;
  logoUrl?: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy?: string;
  updatedBy?: string;

  // Relations
  federation?: any; // Federation (lazy loading)
}

/**
 * DTO pour la création d'une union
 */
export interface CreateUnionDto {
  federationId?: string;
  code: string;
  nom: string;
  sigle?: string;
  adresse?: string;
  siege?: string;
  telephone?: string;
  email?: string;
  statut: 'ACTIVE' | 'SUSPENDUE' | 'DISSOUTE';
  dateCreation: Date;
  dateAgrement?: Date;
  logoUrl?: string;
  description?: string;
}

/**
 * DTO pour la mise à jour d'une union
 */
export interface UpdateUnionDto extends Partial<CreateUnionDto> {}
