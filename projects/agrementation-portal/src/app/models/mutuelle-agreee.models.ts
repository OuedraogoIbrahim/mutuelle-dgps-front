export interface MutuelleAgreee {
    id: string;
    nom: string;
    abbreviation: string;
    code: string;
    email: string;
    telephone: string;
    adresse: string;
    type: TypeMutuelle;
    numeroImmatriculation: string | null;
    regionNom: string;
    provinceNom: string;
    communeNom: string;
    estAgreee: boolean;
    statutDemande: string | null;
    dateCreation: string;
    source: 'MUTUELLE' | 'DEMANDE_AGREMENT';
}

export enum TypeMutuelle {
    COMMUNAUTAIRE = 'COMMUNAUTAIRE',
    PROFESSIONNELLE = 'PROFESSIONNELLE',
    INTERPROFESSIONNELLE = 'INTERPROFESSIONNELLE'
}

export interface MutuellesAgreeesResponse {
    success: boolean;
    data: MutuelleAgreee[];
    currentPage: number;
    totalItems: number;
    totalPages: number;
}

export const TYPE_MUTUELLE_LABELS: Record<TypeMutuelle, string> = {
    [TypeMutuelle.COMMUNAUTAIRE]: 'Communautaire',
    [TypeMutuelle.PROFESSIONNELLE]: 'Professionnelle',
    [TypeMutuelle.INTERPROFESSIONNELLE]: 'Interprofessionnelle'
};

export const SOURCE_LABELS: Record<'MUTUELLE' | 'DEMANDE_AGREMENT', string> = {
    MUTUELLE: 'Mutuelle existante',
    DEMANDE_AGREMENT: 'Demande approuvée'
};
