/**
 * Types de mutuelles selon leur nature
 */
export enum TypeMutuelle {
    COMMUNAUTAIRE = 'COMMUNAUTAIRE',
    PROFESSIONNELLE = 'PROFESSIONNELLE',
    INTERPROFESSIONNELLE = 'INTERPROFESSIONNELLE'
}

/**
 * Interface représentant une mutuelle agréée dans le RIMS
 */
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

/**
 * Réponse de l'API pour la liste des mutuelles agréées
 */
export interface MutuellesAgreeesResponse {
    success: boolean;
    data: MutuelleAgreee[];
    currentPage: number;
    totalItems: number;
    totalPages: number;
}

/**
 * Labels pour les types de mutuelles
 */
export const TYPE_MUTUELLE_LABELS: Record<TypeMutuelle, string> = {
    [TypeMutuelle.COMMUNAUTAIRE]: 'Communautaire',
    [TypeMutuelle.PROFESSIONNELLE]: 'Professionnelle',
    [TypeMutuelle.INTERPROFESSIONNELLE]: 'Interprofessionnelle'
};

/**
 * Labels pour les sources de données
 */
export const SOURCE_LABELS = {
    MUTUELLE: 'Mutuelle existante',
    DEMANDE_AGREMENT: 'Demande agréée'
};
