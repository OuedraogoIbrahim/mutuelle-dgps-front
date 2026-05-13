/**
 * Interface pour une Mutuelle
 */
export interface Mutuelle {
    id: string;
    code: string;
    nom: string;
    abbreviation?: string;
    mail?: string;
    adresse?: string;
    telephone?: string;
    siteWeb?: string;
    type: MutuelleType;
    estAgreee: boolean;
    statut: MutuelleStatut;
    unionId?: string;
    union?: Union;
    structureAccompagnementId?: string;
    structureAccompagnement?: StructureAccompagnement;
    montantCotisation: number;
    regionId?: string;
    region?: Region;
    provinceId?: string;
    province?: Province;
    communeId?: string;
    commune?: Commune;
    dureeObservationMois: number;
    alerteNombreContact?: number;
    alerteNombreMandatParPersonne?: number;
    alerteDureePenaliteJours?: number;
    categorie?: string;
    createdAt?: string;
    updatedAt?: string;
}

/**
 * Type de mutuelle
 */
export type MutuelleType = 'COMMUNAUTAIRE' | 'PROFESSIONNELLE' | 'AUTRE' | 'INITIATIVE_MUTUALISTE';

/**
 * Statut de mutuelle
 */
export type MutuelleStatut = 'ACTIVE' | 'INACTIVE';

/**
 * DTO pour la création d'une mutuelle
 */
export interface CreateMutuelleDto {
    code: string;
    nom: string;
    abbreviation?: string;
    mail?: string;
    adresse?: string;
    telephone?: string;
    siteWeb?: string;
    type: MutuelleType;
    estAgreee: boolean;
    statut: MutuelleStatut;
    unionId?: string;
    structureAccompagnementId?: string;
    montantCotisation: number;
    regionId: string;
    provinceId?: string;
    communeId?: string;
    dureeObservationMois: number;
    alerteNombreContact?: number;
    alerteNombreMandatParPersonne?: number;
    alerteDureePenaliteJours?: number;
    categorie?: string;
}

/**
 * DTO pour la mise à jour d'une mutuelle
 */
export interface UpdateMutuelleDto {
    code?: string;
    nom?: string;
    abbreviation?: string;
    mail?: string;
    adresse?: string;
    telephone?: string;
    siteWeb?: string;
    type?: MutuelleType;
    estAgreee?: boolean;
    statut?: MutuelleStatut;
    unionId?: string;
    structureAccompagnementId?: string;
    montantCotisation?: number;
    regionId?: string;
    provinceId?: string;
    communeId?: string;
    dureeObservationMois?: number;
    alerteNombreContact?: number;
    alerteNombreMandatParPersonne?: number;
    alerteDureePenaliteJours?: number;
    categorie?: string;
}

/**
 * Interface pour une Région
 */
export interface Region {
    id: string;
    nom: string;
    chefLieu?: string;
    code?: string;
    createdAt?: string;
    updatedAt?: string;
}

/**
 * Interface pour une Province
 */
export interface Province {
    id: string;
    nom: string;
    code: string;
    region: {
        id: string;
        nom: string;
    };
    regionId?: string;
    createdAt?: string;
    updatedAt?: string;
}

/**
 * Interface pour une Commune
 */
export interface Commune {
    id: string;
    nom: string;
    code: string;
    province: {
        id: string;
        nom: string;
    } | null;
    provinceId?: string;
    createdAt?: string;
    updatedAt?: string;
}

/**
 * Interface pour une Union
 */
export interface Union {
    id: string;
    code: string;
    nom: string;
    intitule?: string; // Rétrocompatibilité
    abreviation?: string;
    regionId?: string;
    federationId?: string;
    telephone?: string;
    email?: string;
    adresse?: string;
    statut?: boolean;
    description?: string;
    createdAt?: string;
    updatedAt?: string;
}

/**
 * Interface pour une Structure d'Accompagnement
 */
export interface StructureAccompagnement {
    id: string;
    raisonSociale: string;
    sigle: string;
}

/**
 * Interface pour les réponses paginées
 */
export interface PagedResponse<T> {
    content: T[];
    page: {
        number: number;
        size: number;
        totalElements: number;
        totalPages: number;
    };
    stats?: {
        communautaire?: {
            total: number;
            agreees: number;
            nonAgreees: number;
        };
        professionnelle?: {
            total: number;
            agreees: number;
            nonAgreees: number;
        };
        totalMutuelles?: number;
    };
}

/**
 * Interface pour Initiative Mutuelle (show/edit)
 */
export interface InitiativeMutuelleDetail {
    id: string;
    code: string;
    nom: string;
    abbreviation?: string;
    categorie?: string;
    mail?: string;
    adresse?: string;
    telephone?: string;
    siteWeb?: string;
    statut: MutuelleStatut;
    estAgreee: boolean;
    montantCotisation: number;
    dureeObservationMois: number;
    alerteNombreContact?: number;
    alerteNombreMandatParPersonne?: number;
    alerteDureePenaliteJours?: number;
    regionId?: string;
    region?: Region;
    provinceId?: string;
    province?: Province;
    communeId?: string;
    commune?: Commune;
    structureAccompagnementId?: string;
    structureAccompagnement?: StructureAccompagnement;
    createdAt?: string;
    updatedAt?: string;
}

/**
 * Interface pour Federation (show/edit)
 */
export interface FederationDetail {
    id: string;
    code: string;
    nom: string;
    sigle?: string;
    adresse?: string;
    siege?: string;
    telephone?: string;
    email?: string;
    dateCreation?: string;
    description?: string;
    nomPresident?: string;
    prenomPresident?: string;
    telephonePresident?: string;
    numeroImmatriculation?: string;
    numeroArrete?: string;
    createdAt?: string;
    updatedAt?: string;
}

/**
 * Interface pour Union (show/edit)
 */
export interface UnionDetail {
    id: string;
    code: string;
    intitule: string;
    abreviation?: string;
    regionId?: string;
    region?: Region;
    federationId?: string;
    federation?: {
        id: string;
        nom: string;
        sigle?: string;
    };
    telephone?: string;
    email?: string;
    adresse?: string;
    statut?: MutuelleStatut;
    description?: string;
    numeroImmatriculation?: string;
    numeroArrete?: string;
    createdAt?: string;
    updatedAt?: string;
}

/**
 * Union type pour tout type d'initiative
 */
export type InitiativeDetail = InitiativeMutuelleDetail | FederationDetail | UnionDetail;
