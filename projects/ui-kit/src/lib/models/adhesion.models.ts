import { Pack, ServiceMedical } from './mutuelle.models';

export type TypeAdhesionSimple = 'INDIVIDUELLE' | 'FAMILIALE' | 'GROUPE' | 'AUTRE';
export type LienParente = 'CONJOINT' | 'ENFANT' | 'PARENT' | 'AUTRE';
export type StatutAdhesion = 'EN_ATTENTE' | 'VALIDEE' | 'REJETEE' | 'ACTIVE' | 'SUSPENDUE' | 'RESILIEE';

export interface DemandeAdhesion {
    nom: string;
    prenom: string;
    email: string;
    telephone: string;
    dateNaissance: string;
    typeAdhesion: TypeAdhesionSimple;
    packIds: string[];
    beneficiaires?: Beneficiaire[];
}

export interface Beneficiaire {
    id?: string;
    nom: string;
    prenom: string;
    dateNaissance?: string;
    lienParente: LienParente;
    sexe?: 'M' | 'F';
    village?: string;
    situationMatrimoniale?: string;
    lieuNaissance?: string;
    adresse?: string;
    telephone?: string;
    email?: string;
    profession?: string;
    montantCotisation?: number;
    dateAdhesion?: string;
    matricule?: string;
}

export interface Adhesion {
    id?: string;
    matricule?: string;
    adherent: Adherent;
    beneficiaires?: Beneficiaire[];
    packs: Pack[];
    statut: StatutAdhesion;
    dateAdhesion?: string;
    dateExpiration?: string;
    createdAt?: string;
    updatedAt?: string;
    mutuelleId?: string;
    typeAdhesion?: TypeAdhesionSimple;
}

export interface Adherent {
    id?: string;
    matricule?: string;
    nom: string;
    prenom: string;
    email: string;
    telephone: string;
    dateNaissance: string;
    sexe?: 'M' | 'F';
    profession?: string;
    adresse?: string;
    ville?: string;
    statut?: string; // 'ACTIF', etc.
    typeAdhesion: TypeAdhesionSimple;
    keycloakUserId?: string;
    mutuelleId?: string;
    mutuelleName?: string;
    localite?: string;
    localiteCode?: string;
    systemeAdhesionCode?: string;
    montantAdhesion?: number;
    montantCotisation?: number;
    situationMatrimoniale?: string;
    lieuNaissance?: string;
    dateAdhesion?: string;
    lienParente?: LienParente | string;
    beneficiaires?: Beneficiaire[];
}

export interface Cotisation {
    id?: string;
    adhesionId: string;
    packId: string;
    personneId: string;
    isAdherent: boolean;
    annee: number;
    montant?: number;
    datePaiement?: string;
    transactionId: string;
    statut?: 'PAYEE' | 'DUE' | 'EN_RETARD' | 'PAYEE_PARTIELLEMENT' | 'ECHOUEE' | 'EN_ATTENTE';
}

export interface PayerCotisationRequest {
    adhesionId: string;
    packId: string;
    personneId: string;
    isAdherent: boolean;
    annee: number;
    transactionId: string;
}

export interface CarteDonnees {
    adherent: Adherent;
    mutuelle: {
        nom: string;
        sigle: string;
    };
    packs: Pack[];
    qrCodeData: string;
    validiteDebut: string;
    validiteFin: string;
}

export interface CreateCompteAdherentRequest {
    matricule: string;
    nom: string;
    prenom: string;
    dateNaissance: string;
    email: string;
    password: string;
}
