export interface Beneficiaire {
  id: string;
  nom: string;
  prenom: string;
  numeroCarteAdherent: string;
  typeBeneficiaire?: 'ADHERENT' | 'PERSONNE_A_CHARGE';
  actif?: boolean;
  aJourCotisation?: boolean;
}

export interface Mutuelle {
  id: string;
  nom: string;
  code: string;
}

export interface Convention {
  id: string;
  reference: string;
  dateDebut: string;
  dateFin: string;
  tauxCouverture: number;
}

export interface CentreSante {
  id: string;
  nom: string;
  code: string;
}

export interface EligibiliteResponse {
  eligible: boolean;
  message: string;
  beneficiaire: Beneficiaire | null;
  mutuelle: Mutuelle | null;
  convention: Convention | null;
  mutuelleViaInterMutuelle?: Mutuelle | null;  // Mutuelle via convention intermutuelle si applicable
  typesServices?: TypeServiceMutuelle[];
  services?: ServiceMutuelle[];
}

export interface TypeServiceMutuelle {
  id: string;
  code: string;
  libelle: string;
}

export interface ServiceMutuelle {
  id: string;
  code: string;
  libelle: string;
  description?: string;
  typeServiceId: string;
}

export interface VerifierEligibiliteRequest {
  identifiantBeneficiaire: string;
}

export enum TypeSoins {
  CONSULTATION = 'CONSULTATION',
  MEDICAMENT = 'MEDICAMENT',
  HOSPITALISATION = 'HOSPITALISATION',
  CHIRURGIE = 'CHIRURGIE',
  ANALYSE_LABORATOIRE = 'ANALYSE_LABORATOIRE',
  IMAGERIE = 'IMAGERIE',
  URGENCE = 'URGENCE',
  AUTRE = 'AUTRE'
}

export enum StatutActeMedical {
  EN_ATTENTE = 'EN_ATTENTE',
  VALIDE = 'VALIDE',
  REJETE = 'REJETE',
  REMBOURSE = 'REMBOURSE'
}

export interface ServiceSoins {
  id: string;
  nom: string;
  code?: string;
  type?: TypeSoins;
}

export interface LigneActeMedical {
  id?: string;
  typeSoins: string; // Peut être un TypeSoins enum ou un texte libre
  service?: ServiceSoins;
  serviceSoins?: string; // Nom du service
  montant: number;
}

export interface ActeMedical {
  id: string;
  dateActe: string;
  beneficiaire: Beneficiaire;
  centreSante: CentreSante;
  convention: Convention;
  mutuelle: Mutuelle;
  montantTotal: number;
  partBeneficiaire: number;
  partMutuelle: number;
  statut: StatutActeMedical;
  lignes: LigneActeMedical[];
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateActeMedicalRequest {
  dateActe: string;
  beneficiaireId: string;
  lignes: CreateLigneActeMedicalRequest[];
  payeParBeneficiaire?: boolean; // Indique si l'acte sera payé totalement par le bénéficiaire
  mutuelleViaInterMutuelleId?: string;  // ID de la mutuelle via convention intermutuelle si applicable
}

export interface CreateLigneActeMedicalRequest {
  typeSoins: string; // Peut être un TypeSoins enum ou un texte libre si AUTRE
  serviceSoins: string; // Nom du service saisi par l'utilisateur
  montant: number;
}

export interface PagedResponse<T> {
  content: T[];
  pageable: {
    pageNumber: number;
    pageSize: number;
    sort: {
      sorted: boolean;
      unsorted: boolean;
      empty: boolean;
    };
  };
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
}

// Helper pour les labels
export const TYPE_SOINS_LABELS: Record<TypeSoins, string> = {
  [TypeSoins.CONSULTATION]: 'Consultation',
  [TypeSoins.MEDICAMENT]: 'Médicament',
  [TypeSoins.HOSPITALISATION]: 'Hospitalisation',
  [TypeSoins.CHIRURGIE]: 'Chirurgie',
  [TypeSoins.ANALYSE_LABORATOIRE]: 'Analyse de laboratoire',
  [TypeSoins.IMAGERIE]: 'Imagerie médicale',
  [TypeSoins.URGENCE]: 'Urgence',
  [TypeSoins.AUTRE]: 'Autre'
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

// Actes Médicaux Payés par Bénéficiaires
export interface ActeMedicalPayeParBeneficiaire {
  id: string;
  dateActe: string;
  montantTotal: number;
  partBeneficiaire: number;
  partMutuelle: number;
  centreSante: CentreSante;
  mutuelle: Mutuelle;
  beneficiaire: Beneficiaire;
  convention: Convention;
  lignes: LigneActeMedical[];
  statut: StatutActeMedical;
  createdAt?: string;
  updatedAt?: string;
}

export interface ActeMedicalPayeParBeneficiairePageResponse {
  montantTotalPercu: number;
  page: {
    content: ActeMedicalPayeParBeneficiaire[];
    size: number;
    number: number;
    totalElements: number;
    totalPages: number;
  };
}
