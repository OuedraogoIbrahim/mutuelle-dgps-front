/**
 * Modèle : Fédération
 * Structure de haut niveau regroupant plusieurs unions
 */
export interface Federation {
  id: string;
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
  createdAt: Date;
  updatedAt: Date;
  createdBy?: string;
  updatedBy?: string;
}

/**
 * DTO pour la création d'une fédération
 */
export interface CreateFederationDto {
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
 * DTO pour la mise à jour d'une fédération
 */
export interface UpdateFederationDto extends Partial<CreateFederationDto> {}
