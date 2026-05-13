export interface Beneficiaire {
  id: string;
  nom: string;
  prenom: string;
  numeroAdherent?: string;
  numeroCarteAdherent?: string;
  type?: 'ADHERENT' | 'PERSONNE_A_CHARGE';
  typeBeneficiaire?: 'ADHERENT' | 'PERSONNE_A_CHARGE';
  dateNaissance?: string;
  actif?: boolean;
  aJourCotisation?: boolean;
}

export interface CentreSante {
  id: string;
  nom: string;
  code: string;
  ville?: string;
  adresse?: string;
  telephone?: string;
}

export interface Mutuelle {
  id: string;
  nom: string;
  code: string;
}

export interface Convention {
  id: string;
  reference?: string;
  tauxCouverture: number;
  tauxPriseEnCharge?: number; // Alias pour tauxCouverture
  dateDebut: string;
  dateFin: string;
}

export interface EligibiliteResponse {
  eligible: boolean;
  message: string;
  beneficiaire: Beneficiaire | null;
  convention: Convention | null;
  typesServices?: any[];
  services?: any[];
}

export interface VerifierEligibiliteRequest {
  identifiantBeneficiaire: string;
  typeBeneficiaire: 'ADHERENT' | 'PERSONNE_A_CHARGE';
  dateActe: string;
  mutuellePrestaireId?: string; // ID de la mutuelle prestataire si le centre est partenaire
}

export enum TypeActe {
  CONSULTATION = 'CONSULTATION',
  HOSPITALISATION = 'HOSPITALISATION',
  ANALYSE = 'ANALYSE',
  IMAGERIE = 'IMAGERIE',
  MEDICAMENT = 'MEDICAMENT',
  CHIRURGIE = 'CHIRURGIE',
  AUTRE = 'AUTRE'
}

export enum StatutActeMedical {
  EN_ATTENTE = 'EN_ATTENTE',
  VALIDE = 'VALIDE',
  REJETE = 'REJETE',
  REMBOURSE = 'REMBOURSE'
}

export interface LigneActeMedical {
  id?: string;
  typeActe: TypeActe | string;
  description: string;
  montantUnitaire: number;
  quantite: number;
  montantTotal: number;
  montantPrisEnCharge: number;
  prixUnitaire?: number; // Alias pour montantUnitaire
  // Propriétés réelles de l'API
  typeSoins?: string;
  serviceSoins?: string;
  montant?: number;
}

export interface ActeMedical {
  id: string;
  reference: string;
  dateActe: string;
  centreSante: CentreSante;
  mutuelle: Mutuelle;
  beneficiaire: Beneficiaire;
  lignes: LigneActeMedical[];
  montantTotal: number;
  montantPrisEnCharge: number;
  partMutuelle?: number; // Alias pour montantPrisEnCharge
  partBeneficiaire?: number; // Calculé: montantTotal - montantPrisEnCharge
  tauxPriseEnCharge: number;
  statut: StatutActeMedical;
  createdAt: string;
  updatedAt: string;
  dateCreation?: string; // Alias pour createdAt
  dateModification?: string; // Alias pour updatedAt
}

export interface CreateLigneActeMedicalRequest {
  typeActe: TypeActe | string;
  description: string;
  montant: number;
  quantite: number;
}

export interface CreateActeMedicalRequest {
  dateActe: string;
  beneficiaireId: string;
  typeBeneficiaire: 'ADHERENT' | 'PERSONNE_A_CHARGE';
  lignes: CreateLigneActeMedicalRequest[];
  mutuellePrestaireId?: string; // ID de la mutuelle prestataire si acte via intermutualité
  payeParBeneficiaire?: boolean; // Indique si l'acte sera payé totalement par le bénéficiaire
}

export interface ActeMedicalPageResponse {
  content: ActeMedical[];
  page: {
    size: number;
    number: number;
    totalElements: number;
    totalPages: number;
  };
}

export interface CentreSantePageResponse {
  content: CentreSante[];
  page: {
    size: number;
    number: number;
    totalElements: number;
    totalPages: number;
  };
}

/**
 * Modèles pour les centres de santé des mutuelles partenaires
 */
export interface PartenaireCentre {
  mutuelleId: string;
  mutuelleNom: string;
  centres: CentreSante[];
}

/**
 * Centre avec information de la mutuelle partenaire
 */
export interface CentreOption extends CentreSante {
  mutuelle: string;
  mutuelleId: string;
  uniqueId: string; // Identifiant unique combinant centre.id et mutuelleId
}

/**
 * Modèles pour les actes médicaux inter-mutuels
 */
export interface ActeMedicalInterMutualite {
  id: string;
  beneficiaire: Beneficiaire;
  centreSante: CentreSante;
  convention: Convention;
  createdAt: string;
  dateActe: string;
  lignes: LigneActeMedical[];
  montantTotal: number;
  mutuelle: Mutuelle;  // La mutuelle partenaire
  partBeneficiaire: number;
  partMutuelle: number;
  statut: 'EN_ATTENTE' | 'ENREGISTRE' | 'VALIDE' | 'REMBOURSE' | 'REJETE';
  updatedAt: string;
}

export interface ActeMedicalInterMutualitePageResponse {
  content: ActeMedicalInterMutualite[];
  page: {
    number: number;
    size: number;
    totalElements: number;
    totalPages: number;
  };
}

/**
 * Modèles pour les actes médicaux payés par les bénéficiaires
 */
export interface ActeMedicalPayeParBeneficiaire {
  id: string;
  dateActe: string;
  montantTotal: number;
  partBeneficiaire: number;
  partMutuelle: number;
  estRembourceMutuelle: boolean;
  centreSante: CentreSante;
  beneficiaire: Beneficiaire;
  lignes: LigneActeMedical[];
  createdAt: string;
  updatedAt: string;
}

export interface ActeMedicalPayeParBeneficiairePageResponse {
  montantTotalPercu: number;
  page: {
    content: ActeMedicalPayeParBeneficiaire[];
    page: {
      totalElements: number;
      totalPages: number;
      number: number;
      size: number;
    };
  };
}

export const TYPE_ACTE_LABELS: Record<TypeActe, string> = {
  [TypeActe.CONSULTATION]: 'Consultation',
  [TypeActe.HOSPITALISATION]: 'Hospitalisation',
  [TypeActe.ANALYSE]: 'Analyse',
  [TypeActe.IMAGERIE]: 'Imagerie',
  [TypeActe.MEDICAMENT]: 'Médicament',
  [TypeActe.CHIRURGIE]: 'Chirurgie',
  [TypeActe.AUTRE]: 'Autre'
};

export const STATUT_ACTE_LABELS: Record<StatutActeMedical, string> = {
  [StatutActeMedical.EN_ATTENTE]: 'En attente',
  [StatutActeMedical.VALIDE]: 'Validé',
  [StatutActeMedical.REJETE]: 'Rejeté',
  [StatutActeMedical.REMBOURSE]: 'Remboursé'
};

export const STATUT_ACTE_COLORS: Record<StatutActeMedical, string> = {
  [StatutActeMedical.EN_ATTENTE]: 'warning',
  [StatutActeMedical.VALIDE]: 'success',
  [StatutActeMedical.REJETE]: 'danger',
  [StatutActeMedical.REMBOURSE]: 'primary'
};
