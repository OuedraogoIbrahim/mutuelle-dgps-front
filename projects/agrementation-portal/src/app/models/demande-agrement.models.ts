export interface DemandeAgrement {
    id: string;
    code: string;
    nom: string;
    abbreviation: string;
    emailContact: string;
    adresse: string;
    telephone: string;
    type?: TypeMutuelle;
    domaineActivite?: 'RISQUES_COURTS' | 'RISQUES_LONGS' | 'COMBINAISON';
    montantCotisation?: number;
    region?: RefGeographique;
    province?: RefGeographique;
    commune?: RefGeographique;
    union: any | null;
    structureAccompagnement: any | null;
    dureeObservationMois?: number;
    alerteNombreContact?: number;
    alerteNombreMandatParPersonne?: number;
    alerteDureePenaliteJours?: number;
    // Propriétés spécifiques Fédérations
    nomPresident?: string;
    prenomPresident?: string;
    telephonePresident?: string;
    siege?: string;
    // Propriétés spécifiques Unions
    federation?: RefGeographique;
    federationNom?: string;
    regionNom?: string;
    email?: string;
    // Informations légales
    numeroImmatriculation?: string;
    numeroArrete?: string;
    numeroArticle?: string;
    dateSignature?: string;
    documents: DocumentAgrement[];
    membresBureau?: MembreBureau[];
    statut: StatutDemande;
    dateSoumission: string;
    dateTraitement: string | null;
    dateApprobation: string | null;
    traitePar: string | null;
    commentaireAdmin: string | null;
    motifRejet: string | null;
    mutuelleCreeeId: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface DocumentAgrement {
    id: string;
    typeDocument: TypeDocument;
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

export interface RefGeographique {
    id: string;
    nom: string;
    code: string | null;
}

export enum StatutDemande {
    EN_ATTENTE = 'EN_ATTENTE',
    EN_COURS_TRAITEMENT = 'EN_COURS_TRAITEMENT',
    DOCUMENTS_INCOMPLETS = 'DOCUMENTS_INCOMPLETS',
    APPROUVEE = 'APPROUVEE',
    REJETEE = 'REJETEE',
    TERMINEE = 'TERMINEE'
}

export enum TypeMutuelle {
    PRIMAIRE = 'PRIMAIRE',
    SECONDAIRE = 'SECONDAIRE',
    TERTIAIRE = 'TERTIAIRE'
}

export enum DomaineActivite {
    RISQUES_COURTS = 'RISQUES_COURTS',
    RISQUES_LONGS = 'RISQUES_LONGS',
    COMBINAISON = 'COMBINAISON'
}

export enum TypeDocument {
    DEMANDE_AGREMENT = 'DEMANDE_AGREMENT',
    STATUTS_MUTUELLE = 'STATUTS_MUTUELLE',
    REGLEMENT_INTERIEUR = 'REGLEMENT_INTERIEUR',
    PROCES_VERBAL_AG = 'PROCES_VERBAL_AG',
    RAPPORT_FAISABILITE = 'RAPPORT_FAISABILITE',
    CASIER_JUDICIAIRE = 'CASIER_JUDICIAIRE'
}

export const STATUT_LABELS: Record<StatutDemande, string> = {
    [StatutDemande.EN_ATTENTE]: 'En attente',
    [StatutDemande.EN_COURS_TRAITEMENT]: 'En cours de traitement',
    [StatutDemande.DOCUMENTS_INCOMPLETS]: 'Documents incomplets',
    [StatutDemande.APPROUVEE]: 'Approuvée',
    [StatutDemande.REJETEE]: 'Rejetée',
    [StatutDemande.TERMINEE]: 'Terminée'
};

export const STATUT_COLORS: Record<StatutDemande, string> = {
    [StatutDemande.EN_ATTENTE]: 'bg-yellow-100 text-yellow-800',
    [StatutDemande.EN_COURS_TRAITEMENT]: 'bg-blue-100 text-blue-800',
    [StatutDemande.DOCUMENTS_INCOMPLETS]: 'bg-orange-100 text-orange-800',
    [StatutDemande.APPROUVEE]: 'bg-green-100 text-green-800',
    [StatutDemande.REJETEE]: 'bg-red-100 text-red-800',
    [StatutDemande.TERMINEE]: 'bg-purple-100 text-purple-800'
};

export const TYPE_MUTUELLE_LABELS: Record<TypeMutuelle, string> = {
    [TypeMutuelle.PRIMAIRE]: 'Primaire',
    [TypeMutuelle.SECONDAIRE]: 'Secondaire',
    [TypeMutuelle.TERTIAIRE]: 'Tertiaire'
};

export const DOMAINE_ACTIVITE_LABELS: Record<DomaineActivite, string> = {
    [DomaineActivite.RISQUES_COURTS]: 'Risques courts',
    [DomaineActivite.RISQUES_LONGS]: 'Risques longs',
    [DomaineActivite.COMBINAISON]: 'Combinaison'
};

export const TYPE_DOCUMENT_LABELS: Record<TypeDocument, string> = {
    [TypeDocument.DEMANDE_AGREMENT]: 'Demande d\'agrément',
    [TypeDocument.STATUTS_MUTUELLE]: 'Statuts de la mutuelle',
    [TypeDocument.REGLEMENT_INTERIEUR]: 'Règlement intérieur',
    [TypeDocument.PROCES_VERBAL_AG]: 'Procès-verbal AG',
    [TypeDocument.RAPPORT_FAISABILITE]: 'Rapport de faisabilité',
    [TypeDocument.CASIER_JUDICIAIRE]: 'Casier judiciaire'
};

export interface DemandeAgrementPageResponse {
    success: boolean;
    data: DemandeAgrement[];
    currentPage: number;
    totalItems: number;
    totalPages: number;
}
