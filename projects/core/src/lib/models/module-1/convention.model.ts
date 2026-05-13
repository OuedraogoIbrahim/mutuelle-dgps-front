import { CentreSante } from "./centre-sante.model";

/**
 * Modèle : Convention Mutuelle-Centre de Santé
 * Accord entre une mutuelle et un centre de santé
 */
export interface ConventionMutuelleCentre {
  id: string;
  mutuelleId: string;
  centreSanteId: string;
  numeroConvention?: string;
  dateDebut: Date;
  dateFin?: Date;
  statut: 'EN_PROJET' | 'ACTIVE' | 'SUSPENDUE' | 'EXPIREE' | 'RESILIEE';
  tauxCouvertureGeneral?: number;
  delaiPaiement?: number;
  observations?: string;
  fichierConventionUrl?: string;
  createdAt: Date;
  updatedAt: Date;

  // Relations
  mutuelle?: any;
  centreSante?: CentreSante;
  prestationsConvention?: PrestationConvention[];
  packsConvention?: PackConvention[];
}

/**
 * Modèle : Prestation dans une Convention
 * Prestations disponibles dans le cadre d'une convention avec tarifs négociés
 */
export interface PrestationConvention {
  id: string;
  conventionId: string;
  prestationId: string;
  prixUnitaire: number;
  tauxCouverture?: number;
  plafondAnnuel?: number;
  actif: boolean;
  createdAt: Date;
  updatedAt: Date;

  // Relations
  convention?: ConventionMutuelleCentre;
  prestation?: any;
}

/**
 * Modèle : Pack dans une Convention
 * Packs de soins disponibles dans le cadre d'une convention
 */
export interface PackConvention {
  id: string;
  conventionId: string;
  packSoinId: string;
  actif: boolean;
  createdAt: Date;
  updatedAt: Date;

  // Relations
  convention?: ConventionMutuelleCentre;
  packSoin?: any;
}

/**
 * DTO pour la création d'une convention
 */
export interface CreateConventionDto {
  mutuelleId: string;
  centreSanteId: string;
  numeroConvention?: string;
  dateDebut: Date;
  dateFin?: Date;
  statut: 'EN_PROJET' | 'ACTIVE' | 'SUSPENDUE' | 'EXPIREE' | 'RESILIEE';
  tauxCouvertureGeneral?: number;
  delaiPaiement?: number;
  observations?: string;
  fichierConventionUrl?: string;
}

/**
 * DTO pour la mise à jour d'une convention
 */
export interface UpdateConventionDto extends Partial<CreateConventionDto> {}

/**
 * DTO pour l'ajout d'une prestation à une convention
 */
export interface AddPrestationToConventionDto {
  prestationId: string;
  prixUnitaire: number;
  tauxCouverture?: number;
  plafondAnnuel?: number;
  actif: boolean;
}

/**
 * DTO pour l'ajout d'un pack à une convention
 */
export interface AddPackToConventionDto {
  packSoinId: string;
  actif: boolean;
}
