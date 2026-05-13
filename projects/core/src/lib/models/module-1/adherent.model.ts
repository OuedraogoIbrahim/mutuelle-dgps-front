/**
 * Modèle : Adhérent
 * Personne physique reconnue comme membre d'une mutuelle
 */
export interface Adherent {
  id: string;
  nom: string;
  prenom: string;
  dateNaissance: Date;
  sexe: 'M' | 'F';
  nip?: string;
  adresse?: string;
  commune?: string;
  region?: string;
  telephone?: string;
  email?: string;
  statut: 'ACTIF' | 'SUSPENDU' | 'RADIE';
  createdAt: Date;
  updatedAt: Date;
  createdBy?: string;
  updatedBy?: string;

  // Relations
  adhesions?: Adhesion[];
}

/**
 * Modèle : Adhésion
 * Contrat liant une personne à une mutuelle
 */
export interface Adhesion {
  id: string;
  adherentId: string;
  mutuelleId: string;
  systemeAdhesionId: string;
  dateAdhesion: Date;
  numeroAdhesion: string;
  montantFraisAdhesion: number;
  datePayementFraisAdhesion?: Date;
  statut: 'EN_ATTENTE' | 'ACTIVE' | 'SUSPENDUE' | 'RESILIEE';
  dateResiliation?: Date;
  nombreBeneficiairesMax: number;
  nombreBeneficiairesActuels: number;
  createdAt: Date;
  updatedAt: Date;
  createdBy?: string;
  updatedBy?: string;

  // Relations
  adherent?: Adherent;
  mutuelle?: any; // Mutuelle
  systemeAdhesion?: any; // SystemeAdhesion
  beneficiaires?: Beneficiaire[];
}

/**
 * Modèle : Bénéficiaire
 * Personne couverte par les droits d'un adhérent
 */
export interface Beneficiaire {
  id: string;
  adhesionId: string;
  nom: string;
  prenom: string;
  dateNaissance: Date;
  sexe: 'M' | 'F';
  lienParente: 'ADHERENT' | 'CONJOINT' | 'ENFANT' | 'PARENT' | 'AUTRE';
  statut: 'ACTIF' | 'SUSPENDU' | 'RADIE';
  dateSuspension?: Date;
  motifRadiation?: string;
  dateRadiation?: Date;
  createdAt: Date;
  updatedAt: Date;
  createdBy?: string;
  updatedBy?: string;

  // Relations
  adhesion?: Adhesion;
}

/**
 * DTO pour la création d'un adhérent
 */
export interface CreateAdherentDto {
  nom: string;
  prenom: string;
  dateNaissance: Date;
  sexe: 'M' | 'F';
  nip?: string;
  adresse?: string;
  commune?: string;
  region?: string;
  telephone?: string;
  email?: string;
}

/**
 * DTO pour la mise à jour d'un adhérent
 */
export interface UpdateAdherentDto {
  nom?: string;
  prenom?: string;
  adresse?: string;
  commune?: string;
  region?: string;
  telephone?: string;
  email?: string;
  statut?: 'ACTIF' | 'SUSPENDU' | 'RADIE';
}

/**
 * DTO pour la création d'une adhésion
 */
export interface CreateAdhesionDto {
  adherentId: string;
  mutuelleId: string;
  systemeAdhesionId: string;
  montantFraisAdhesion: number;
}

/**
 * DTO pour la création d'un bénéficiaire
 */
export interface CreateBeneficiaryDto {
  adhesionId: string;
  nom: string;
  prenom: string;
  dateNaissance: Date;
  sexe: 'M' | 'F';
  lienParente: 'CONJOINT' | 'ENFANT' | 'PARENT' | 'AUTRE';
}
