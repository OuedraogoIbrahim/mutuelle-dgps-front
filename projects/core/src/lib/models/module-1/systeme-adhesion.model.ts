/**
 * Modèle : Système d'Adhésion
 * Type de relation entre une personne et la mutuelle
 */
export interface SystemeAdhesion {
  id: string;
  code: string;
  libelle: string;
  description?: string;
  typeSysteme: 'INDIVIDUEL' | 'FAMILIAL' | 'GROUPE' | 'AUTRE';
  nombreBeneficiairesMax?: number;
  actif: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Modèle : Association Mutuelle-Système d'Adhésion
 * Configuration des systèmes d'adhésion autorisés par une mutuelle
 */
export interface MutuelleSystemeAdhesion {
  id: string;
  mutuelleId: string;
  systemeAdhesionId: string;
  nombreBeneficiairesInclus: number;
  coutParBeneficiaireSupplementaire: number;
  actif: boolean;
  createdAt: Date;
  updatedAt: Date;

  // Relations
  mutuelle?: any;
  systemeAdhesion?: SystemeAdhesion;
}

/**
 * DTO pour la création d'un système d'adhésion
 */
export interface CreateSystemeAdhesionDto {
  code: string;
  libelle: string;
  description?: string;
  typeSysteme: 'INDIVIDUEL' | 'FAMILIAL' | 'GROUPE' | 'AUTRE';
  nombreBeneficiairesMax?: number;
  actif: boolean;
}

/**
 * DTO pour la mise à jour d'un système d'adhésion
 */
export interface UpdateSystemeAdhesionDto extends Partial<CreateSystemeAdhesionDto> {}

/**
 * DTO pour la configuration mutuelle-système d'adhésion
 */
export interface ConfigMutuelleSystemeAdhesionDto {
  systemeAdhesionId: string;
  nombreBeneficiairesInclus: number;
  coutParBeneficiaireSupplementaire: number;
  actif: boolean;
}
