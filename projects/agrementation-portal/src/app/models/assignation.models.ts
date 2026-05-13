export interface UtilisateurCotems {
    id: string;
    email: string;
    nom: string;
    prenom: string;
    telephone?: string;
    role: {
        id: string;
        nom: string;
    };
    createdAt: string;
}

export interface DocumentAutoriseInfo {
    id: string;
    typeDocument: string;
    nomFichier: string;
}

export interface DocumentInfo {
    id: string;
    typeDocument: string;
    nomFichier: string;
    cheminFichier: string;
    tailleFichier: number;
    dateUpload: string;
}

export interface MembreBureau {
    id: string;
    nom: string;
    prenom: string;
    telephone: string;
    fonction: string;
    type?: string;
    urlCassierJudiciaire?: string;
    appartientConseilAdministration?: boolean; // true ou undefined = Conseil, false = Organe de Contrôle
}

// Pour le SECRETARIAT_COTEMS : assignations d'un dossier
export interface AssignationDossier {
    id: string;
    demandeAgrementId: string;
    demandeCode: string;
    demandeNom: string;
    utilisateurCotems: {
        id: string;
        email: string;
        nom: string;
        prenom: string;
    };
    peutFaireSynthese: boolean;
    accesTousDocuments: boolean;
    documentsAutorises?: DocumentAutoriseInfo[];
    dateAssignation: string;
    statut: StatutAssignation;
    assignePar: {
        id: string;
        email: string;
        nom: string;
        prenom: string;
    };
}

// Pour l'UTILISATEUR_COTEMS : mes dossiers assignés (liste)
export interface MesDossiersResponse {
    assignationId: string;
    demandeAgrementId: string;
    code: string;
    nom: string;
    emailContact: string;
    statut: string;
    typeDemande?: 'mutuelle' | 'federation' | 'union';
    peutFaireSynthese: boolean;
    accesTousDocuments: boolean;
    documentsAutorises?: DocumentAutoriseInfo[];
    dateAssignation: string;
    assignePar: {
        id: string;
        email?: string;
        nom: string;
        prenom: string;
    };
    nombreCommentaires?: number;
    syntheseExiste?: boolean;
}

// Pour l'UTILISATEUR_COTEMS : détail d'un dossier assigné
export interface DossierDetailResponse {
    peutFaireSynthese: boolean;
    accesTousDocuments: boolean;
    documentsAutorises: string[]; // Array de document IDs
    demande: {
        id: string;
        code: string;
        nom: string;
        type: string;
        domaineActivite?: 'RISQUES_COURTS' | 'RISQUES_LONGS' | 'COMBINAISON';
        abbreviation?: string;
        emailContact: string;
        telephone: string;
        adresse: string;
        commune?: { id: string; nom: string; code: string | null };
        province?: { id: string; nom: string; code: string | null };
        region?: { id: string; nom: string; code: string | null };
        statut: string;
        dateSoumission: string;
        dateCreation: string;
        dateApprobation?: string | null;
        dateTraitement?: string | null;
        motifRejet?: string | null;
        commentaireAdmin?: string | null;
        montantCotisation?: number;
        dureeObservationMois?: number;
        alerteNombreMandatParPersonne?: number;
        alerteNombreContact?: number | null;
        alerteDureePenaliteJours?: number | null;
        structureAccompagnement?: any | null;
        union?: any | null;
        traitePar?: any | null;
        mutuelleCreeeId?: string | null;
        // Informations légales
        numeroImmatriculation?: string;
        numeroArrete?: string;
        numeroArticle?: string;
        dateSignature?: string;
        createdAt: string;
        updatedAt: string;
        documents: DocumentInfo[];
        membresBureau?: MembreBureau[];
    };
}

export enum StatutAssignation {
    ACTIF = 'ACTIF',
    TERMINE = 'TERMINE',
    ARCHIVE = 'ARCHIVE'
}

export const STATUT_ASSIGNATION_LABELS: Record<StatutAssignation, string> = {
    [StatutAssignation.ACTIF]: 'Actif',
    [StatutAssignation.TERMINE]: 'Terminé',
    [StatutAssignation.ARCHIVE]: 'Archivé'
};

export const STATUT_ASSIGNATION_COLORS: Record<StatutAssignation, string> = {
    [StatutAssignation.ACTIF]: 'bg-green-100 text-green-800',
    [StatutAssignation.TERMINE]: 'bg-blue-100 text-blue-800',
    [StatutAssignation.ARCHIVE]: 'bg-gray-100 text-gray-800'
};

export interface AssignationRequest {
    userId: string;
    accesTousDocuments: boolean;
    documentsAutorises: string[];
    peutFaireSynthese: boolean;
}

export interface AssignationPayload {
    assignations: AssignationRequest[];
}

export interface UtilisateurCotemsPageResponse {
    data: UtilisateurCotems[];
    totalItems: number;
    totalPages: number;
    currentPage: number;
    success: boolean;
}
