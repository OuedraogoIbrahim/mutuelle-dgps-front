/**
 * Modèle représentant un parrain dans le système.
 */
export interface Parrain {
  id: string;
  matricule: string;
  nom: string;
  telephone: string;
  email?: string;
  adresse: string;
  mutuelleId: string;
  mutuelleNom?: string;
  filleuls?: Filleul[];
  createdAt: string;
  updatedAt: string;
}

/**
 * Modèle représentant un filleul (adhérent ou personne à charge).
 */
export interface Filleul {
  id: string;
  matricule?: string; // Uniquement pour les adhérents
  nom: string;
  prenom: string;
  telephone: string;
  type: 'ADHERENT' | 'PERSONNE_A_CHARGE';
  adherentPrincipalMatricule?: string; // Uniquement pour les personnes à charge
  adherentPrincipalNom?: string; // Uniquement pour les personnes à charge
  systemeAdhesionId?: string;
  systemeAdhesionNom?: string;
}

/**
 * Données pour créer un nouveau parrain.
 */
export interface CreateParrainRequest {
  nom: string;
  telephone: string;
  email?: string;
  adresse: string;
}

/**
 * Données pour mettre à jour un parrain existant.
 */
export interface UpdateParrainRequest {
  nom: string;
  telephone: string;
  email?: string;
  adresse: string;
}

/**
 * Type de filleul (adhérent ou personne à charge).
 */
export type FilleulType = 'ADHERENT' | 'PERSONNE_A_CHARGE';

/**
 * Données pour ajouter un filleul à un parrain.
 */
export interface AddFilleulRequest {
  type: FilleulType;
  filleulId: string;
}

/**
 * Filleul à retirer d'un parrain.
 */
export interface FilleulToRemove {
  type: FilleulType;
  filleulId: string;
}

/**
 * Données pour retirer un ou plusieurs filleuls d'un parrain.
 */
export interface RemoveFilleulsRequest {
  filleuls: FilleulToRemove[];
}

/**
 * Réponse paginée des parrains.
 */
export interface PagedParrainsResponse {
  content: Parrain[];
  page: {
    totalPages: number;
    totalElements: number;
    size: number;
    number: number;
  };
  pageable: {
    pageNumber: number;
    pageSize: number;
    sort: {
      empty: boolean;
      sorted: boolean;
      unsorted: boolean;
    };
  };
  last: boolean;
  first: boolean;
  numberOfElements: number;
  empty: boolean;
}
