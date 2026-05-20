/**
 * Modèles TypeScript pour la gestion des demandes d'agrément des mutuelles
 * Basé sur l'API: /api/public/demandes-agrement et /api/v1/admin/demandes-agrement
 */

// ===== ENUMS =====

export enum TypeMutuelle {
  PROFESSIONNELLE = 'PROFESSIONNELLE',
  AUTRE = 'AUTRE',
  COMMUNAUTAIRE = 'COMMUNAUTAIRE'
}

export enum StatutDemandeAgrement {
  EN_ATTENTE = 'EN_ATTENTE',
  EN_COURS_EXAMEN = 'EN_COURS_EXAMEN',
  APPROUVEE = 'APPROUVEE',
  REJETEE = 'REJETEE',
  TERMINEE = 'TERMINEE'
}

export enum TypeDocumentAgrement {
  DEMANDE_AGREMENT = 'DEMANDE_AGREMENT',
  PROCES_VERBAL_AG = 'PROCES_VERBAL_AG',
  CASIER_JUDICIAIRE = 'CASIER_JUDICIAIRE',
  RAPPORT_FAISABILITE = 'RAPPORT_FAISABILITE',
  STATUTS_MUTUELLE = 'STATUTS_MUTUELLE',
  REGLEMENT_INTERIEUR = 'REGLEMENT_INTERIEUR'
}

// ===== INTERFACES =====

export interface LocalisationInfo {
  id: string;
  nom: string;
  code?: string;
}

export interface UnionInfo {
  id: string;
  nom: string;
  code?: string;
}

export interface UserInfo {
  id: string;
  username: string;
  nom: string;
  prenom: string;
}

export interface DocumentInfo {
  id: string;
  typeDocument: TypeDocumentAgrement;
  typeDocumentDescription?: string;
  nomFichier: string;
  cheminFichier?: string;
  typeMime?: string;
  tailleFichier: number;
  estValide?: boolean;
  commentaireAdmin?: string;
  dateUpload: string;
  dateValidation?: string;
}

// ===== REQUEST MODELS =====

/**
 * Données pour créer une demande d'agrément
 * Utilisé pour POST /api/public/demandes-agrement
 */
export interface CreateDemandeAgrementRequest {
  code: string;
  nom: string;
  abbreviation?: string;
  emailContact: string;
  adresse?: string;
  telephone?: string;
  type: TypeMutuelle;
  regionId: string;
  provinceId?: string;
  communeId?: string;
  unionId?: string;
  montantCotisation: number;
  structureAccompagnementId?: string;
  dureeObservationMois?: number;
  alerteNombreContact?: number;
  alerteNombreMandatParPersonne?: number;
  alerteDureePenaliteJours?: number;
  numeroArrete?: string;
  numeroArticle?: string;
  dateSignature?: string;
}

/**
 * Données pour approuver une demande
 * Utilisé pour POST /api/v1/admin/demandes-agrement/{id}/approuver
 */
export interface ApprouverDemandeRequest {
  commentaire?: string;
}

/**
 * Données pour rejeter une demande
 * Utilisé pour POST /api/v1/admin/demandes-agrement/{id}/rejeter
 */
export interface RejeterDemandeRequest {
  motifRejet: string;
}

/**
 * Données pour créer une demande d'agrément depuis le portail mutuelle
 * Utilisé pour POST /api/v1/mutuelles/demandes-agrement
 * Les informations de la mutuelle (nom, email, région, etc.) sont récupérées automatiquement
 */
export interface CreateDemandeAgrementMutuelleRequest {
  domaineActivite?: 'RISQUES_COURTS' | 'RISQUES_LONGS' | 'COMBINAISON';
  montantCotisation?: number;
  dureeObservationMois?: number;
  notes?: string;
  numeroArrete: string;
  numeroArticle: string;
  dateSignature: string;
}

// ===== RESPONSE MODELS =====

/**
 * Modèle complet d'une demande d'agrément
 */
export interface DemandeAgrement {
  id: string;
  code: string;
  nom: string;
  abbreviation?: string;
  emailContact: string;
  adresse?: string;
  telephone?: string;
  type: TypeMutuelle;

  // Localisation
  region: LocalisationInfo;
  province?: LocalisationInfo;
  commune?: LocalisationInfo;
  union?: UnionInfo;

  // Paramètres
  montantCotisation: number;
  dureeObservationMois?: number;
  alerteNombreContact?: number;
  alerteNombreMandatParPersonne?: number;
  alerteDureePenaliteJours?: number;

  // Informations légales
  numeroArrete?: string;
  numeroArticle?: string;
  dateSignature?: string;
  numeroImmatriculation?: string;

  // Documents
  documents: DocumentInfo[];

  // Statut
  statut: StatutDemandeAgrement;
  dateSoumission: string;
  dateTraitement?: string;
  dateApprobation?: string;

  // Traitement
  traitePar?: UserInfo;
  commentaireAdmin?: string;
  motifRejet?: string;

  // Lien vers mutuelle créée
  mutuelleCreeeId?: string;

  // Audit
  createdAt: string;
  updatedAt?: string;
}

/**
 * Réponse paginée pour la liste des demandes
 */
export interface PagedDemandesAgrement {
  success: boolean;
  data: DemandeAgrement[];
  currentPage: number;
  totalItems: number;
  totalPages: number;
}

/**
 * Wrapper de réponse API standard
 */
export interface DemandeAgrementApiResponse<T = DemandeAgrement> {
  success: boolean;
  message?: string;
  raison?: string; // 'est_agree' | 'aucune_demande' | 'demande_existante'
  estAgreee?: boolean; // Indique si la mutuelle est agréée
  data?: T;
}

/**
 * Réponse après approbation d'une demande
 */
export interface ApprobationResponse {
  id: string;
  statut: StatutDemandeAgrement;
  dateApprobation: string;
  mutuelleCreeeId: string;
  traitePar: UserInfo;
  commentaireAdmin?: string;
}

/**
 * Réponse après rejet d'une demande
 */
export interface RejetResponse {
  id: string;
  statut: StatutDemandeAgrement;
  dateTraitement: string;
  motifRejet: string;
  traitePar: UserInfo;
  commentaireAdmin?: string;
}

// ===== HELPER FUNCTIONS =====

/**
 * Libellés des types de mutuelles
 */
export const TYPE_MUTUELLE_LABELS: Record<TypeMutuelle, string> = {
  [TypeMutuelle.PROFESSIONNELLE]: 'Mutuelle Professionnelle',
  [TypeMutuelle.AUTRE]: 'Autre',
  [TypeMutuelle.COMMUNAUTAIRE]: 'Mutuelle Communautaire'
};

/**
 * Libellés des statuts de demande
 */
export const STATUT_DEMANDE_LABELS: Record<StatutDemandeAgrement, string> = {
  [StatutDemandeAgrement.EN_ATTENTE]: 'En attente',
  [StatutDemandeAgrement.EN_COURS_EXAMEN]: 'En cours d\'examen',
  [StatutDemandeAgrement.APPROUVEE]: 'Approuvée',
  [StatutDemandeAgrement.REJETEE]: 'Rejetée',
  [StatutDemandeAgrement.TERMINEE]: 'Terminée'
};

/**
 * Libellés des types de documents
 */
export const TYPE_DOCUMENT_LABELS: Record<TypeDocumentAgrement, string> = {
  [TypeDocumentAgrement.DEMANDE_AGREMENT]: 'Demande d\'agrément timbrée (500 FCFA)',
  [TypeDocumentAgrement.PROCES_VERBAL_AG]: 'Procès-verbal AG constitutive',
  [TypeDocumentAgrement.CASIER_JUDICIAIRE]: 'Extraits casier judiciaire des membres du conseil d\'administration en un seul fichier',
  [TypeDocumentAgrement.RAPPORT_FAISABILITE]: 'Rapport d\'étude de faisabilité',
  [TypeDocumentAgrement.STATUTS_MUTUELLE]: 'Statuts de la mutuelle (3 copies certifiées)',
  [TypeDocumentAgrement.REGLEMENT_INTERIEUR]: 'Règlement intérieur (3 copies certifiées)'
};

/**
 * Couleurs des badges de statut
 */
export const STATUT_COLORS: Record<StatutDemandeAgrement, string> = {
  [StatutDemandeAgrement.EN_ATTENTE]: 'bg-yellow-100 text-yellow-800',
  [StatutDemandeAgrement.EN_COURS_EXAMEN]: 'bg-blue-100 text-blue-800',
  [StatutDemandeAgrement.APPROUVEE]: 'bg-green-100 text-green-800',
  [StatutDemandeAgrement.REJETEE]: 'bg-red-100 text-red-800',
  [StatutDemandeAgrement.TERMINEE]: 'bg-purple-100 text-purple-800'
};

/**
 * Formats de fichiers acceptés
 */
export const ACCEPTED_FILE_FORMATS = '.pdf,.jpg,.jpeg,.png,.doc,.docx';
export const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20 MB

/**
 * Liste des types de documents requis (tous obligatoires) - Portail Public
 */
export const DOCUMENTS_REQUIS: TypeDocumentAgrement[] = [
  TypeDocumentAgrement.DEMANDE_AGREMENT,
  TypeDocumentAgrement.PROCES_VERBAL_AG,
  TypeDocumentAgrement.RAPPORT_FAISABILITE,
  TypeDocumentAgrement.STATUTS_MUTUELLE,
  TypeDocumentAgrement.REGLEMENT_INTERIEUR
];

/**
 * Liste des types de documents requis (tous obligatoires) - Portail Mutuelle
 * Utilise le même enum que le portail public
 */
export const DOCUMENTS_REQUIS_MUTUELLE: TypeDocumentAgrement[] = [
  TypeDocumentAgrement.PROCES_VERBAL_AG,
  TypeDocumentAgrement.RAPPORT_FAISABILITE,
  TypeDocumentAgrement.STATUTS_MUTUELLE,
  TypeDocumentAgrement.REGLEMENT_INTERIEUR
];

