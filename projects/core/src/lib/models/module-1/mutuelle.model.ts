/**
 * Modèle : Mutuelle
 * Organisme de protection sociale de base
 */
export interface Mutuelle {
  id: string;
  unionId?: string;
  mutuelleParenteId?: string;
  code: string;
  nom: string;
  sigle?: string;
  typeMutuelle: 'COMMUNAUTAIRE' | 'PROFESSIONNELLE' | 'MIXTE';
  regionId?: string;
  provinceId?: string;
  communeId?: string;
  localiteId?: string;
  adresse?: string;
  siege?: string;
  telephone?: string;
  email?: string;
  siteWeb?: string;
  statut: 'ACTIVE' | 'SUSPENDUE' | 'DISSOUTE';
  dateCreation: Date;
  dateAgrement?: Date;
  numeroAgrement?: string;
  nombreAdherentsActifs?: number;
  populationCible?: string;
  logoUrl?: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy?: string;
  updatedBy?: string;

  // Relations
  union?: any; // Union (lazy loading)
  mutuelleParente?: any; // Mutuelle (lazy loading)
  region?: any; // Region (lazy loading)
  province?: any; // Province (lazy loading)
  commune?: any; // Commune (lazy loading)
  localite?: any; // Localite (lazy loading)
}

/**
 * DTO pour la création d'une mutuelle
 */
export interface CreateMutuelleDto {
  unionId?: string;
  mutuelleParenteId?: string;
  code: string;
  nom: string;
  sigle?: string;
  typeMutuelle: 'COMMUNAUTAIRE' | 'PROFESSIONNELLE' | 'MIXTE';
  regionId?: string;
  provinceId?: string;
  communeId?: string;
  localiteId?: string;
  adresse?: string;
  siege?: string;
  telephone?: string;
  email?: string;
  siteWeb?: string;
  statut: 'ACTIVE' | 'SUSPENDUE' | 'DISSOUTE';
  dateCreation: Date;
  dateAgrement?: Date;
  numeroAgrement?: string;
  populationCible?: string;
  logoUrl?: string;
  description?: string;
}

/**
 * DTO pour la mise à jour d'une mutuelle
 */
export interface UpdateMutuelleDto extends Partial<CreateMutuelleDto> {}
