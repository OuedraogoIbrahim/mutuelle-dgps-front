import { Union } from './federation.models';

export enum TypeAdhesion {
    INDIVIDUEL = 'INDIVIDUEL',
    FAMILLE = 'FAMILLE',
    GROUPE = 'GROUPE'
}

export interface Mutuelle {
    id?: string;
    matriculeNationale: string;
    nom: string;
    sigle: string;
    email?: string;
    adresse: string;
    droitAdhesionFixe?: number;
    unionId: string;
    typesOfferts?: TypeAdhesion[];
    union?: Union;
    packs?: Pack[];
    pieceJointes?: PieceJointe[];
    createdAt?: string;
    updatedAt?: string;
}

export interface Pack {
    id?: string;
    code?: string;
    nom: string;
    description?: string;
    estPackDeBase?: boolean;
    actif: boolean;
    montant?: number;
    cotisationParPersonne?: number;
    tauxCouvertureGlobal?: number;
    quotaMaxBeneficiaires?: number;
    typeAdhesion?: TypeAdhesion;
    mutuelleId?: string;
    serviceIds?: string[];
    services?: ServiceMedical[];
}

export interface ServiceMedical {
    id?: string;
    nom: string;
    description: string;
    createdAt?: string;
    updatedAt?: string;
}

export interface PieceJointe {
    id?: string;
    nom: string;
    type: string;
    url: string;
    taille?: number;
}

export interface CreateMutuelleRequest {
    matriculeNationale: string;
    nom: string;
    sigle: string;
    email?: string;
    adresse: string;
    droitAdhesionFixe?: number;
    unionId: string;
    typesOfferts?: TypeAdhesion[];
    pieceJointes?: PieceJointe[];
}

export interface UpdateMutuelleRequest extends CreateMutuelleRequest {
    id: string;
    packs?: Pack[];
}

export interface CreateServiceMedicalRequest {
    nom: string;
    description: string;
}

export interface UpdateServiceMedicalRequest extends CreateServiceMedicalRequest {
    id: string;
}
