export enum TypeCentreSante {
    CSPS = 'CSPS',
    CMA = 'CMA',
    CM = 'CM',
    CHU = 'CHU',
    CHR = 'CHR',
    CHUR= 'CHUR',
    CHD = 'CHD',
    CLINIQUE_PRIVEE = 'CLINIQUE_PRIVEE',
    CABINET_MEDICAL = 'CABINET_MEDICAL',
    PHARMACIE = 'PHARMACIE',
    LABORATOIRE = 'LABORATOIRE',
    AUTRE = 'AUTRE'
}

export enum StatutCentreSante {
    ACTIF = 'ACTIF',
    INACTIF = 'INACTIF'
}

export interface CentreSante {
    id: string;
    nom: string;
    code: string;
    type: TypeCentreSante;
    statut: StatutCentreSante;
    regionId?: string;
    regionNom?: string;
    provinceId?: string;
    provinceNom?: string;
    communeId?: string;
    communeNom?: string;
    localiteId?: string;
    localiteNom?: string;
    longitude?: number;
    latitude?: number;
    telephone?: string;
    email?: string;
    createdAt?: string;
    updatedAt?: string;
}

export interface CreateCentreSanteDto {
    nom: string;
    code: string;
    type: TypeCentreSante;
    statut: StatutCentreSante;
    regionId?: string;
    provinceId?: string;
    communeId?: string;
    localiteId?: string;
    longitude?: number;
    latitude?: number;
    telephone?: string;
    email?: string;
}

export interface UpdateCentreSanteDto {
    nom: string;
    code: string;
    type: TypeCentreSante;
    statut: StatutCentreSante;
    regionId?: string;
    provinceId?: string;
    communeId?: string;
    localiteId?: string;
    longitude?: number;
    latitude?: number;
    telephone?: string;
    email?: string;
}

export const TYPE_CENTRE_SANTE_LABELS: Record<TypeCentreSante, string> = {
    [TypeCentreSante.CSPS]: 'CSPS',
    [TypeCentreSante.CMA]: 'CMA',
    [TypeCentreSante.CM]: 'CM',
    [TypeCentreSante.CHU]: 'CHU',
    [TypeCentreSante.CHR]: 'CHR',
    [TypeCentreSante.CHD]: 'CHD',
    [TypeCentreSante.CHUR]: 'CHUR',
    [TypeCentreSante.CLINIQUE_PRIVEE]: 'Clinique Privée',
    [TypeCentreSante.CABINET_MEDICAL]: 'Cabinet Médical',
    [TypeCentreSante.PHARMACIE]: 'Pharmacie',
    [TypeCentreSante.LABORATOIRE]: 'Laboratoire',
    [TypeCentreSante.AUTRE]: 'Autre'
};

export const STATUT_CENTRE_SANTE_LABELS: Record<StatutCentreSante, string> = {
    [StatutCentreSante.ACTIF]: 'Actif',
    [StatutCentreSante.INACTIF]: 'Inactif'
};
