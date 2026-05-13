/**
 * Modèle représentant un adhérent dans le système.
 */
export interface Adherent {
  id: string;
  matricule: string;
  nom: string;
  prenom: string;
  dateNaissance: string;
  dateAdhesion?: string;
  sexe: 'M' | 'F';
  profession?: string;
  telephone: string;
  email?: string;
  adresse: string;
  ville: string;
  localiteId: string;
  localiteNom?: string;
  systemeAdhesionId: string;
  systemeAdhesionNom?: string;
  montantAdhesion: number;
  montantCotisation: number;
  parrainId?: string | null;
  parrainMatricule?: string | null;
  parrainNom?: string | null;
  photoUrl?: string | null;
  statut: 'ACTIF' | 'INACTIF' | 'SUSPENDU';
  statutCotisante?: 'à jour' | 'non à jour';
  createdAt: string;
  updatedAt: string;
}

/**
 * Données pour créer un nouvel adhérent.
 */
export interface CreateAdherentRequest {
  nom: string;
  prenom: string;
  dateNaissance: string;
  dateAdhesion?: string;
  sexe: 'M' | 'F';
  profession?: string;
  telephone: string;
  email?: string;
  adresse: string;
  ville: string;
  localiteId: string;
  systemeAdhesionId: string;
  montantAdhesion: number;
  montantCotisation: number;
  parrainId?: string;
  photo: File; // Image obligatoire pour la carte d'adhérent
}

/**
 * Données pour mettre à jour un adhérent existant.
 */
export interface UpdateAdherentRequest {
  nom: string;
  prenom: string;
  dateNaissance: string;
  dateAdhesion?: string;
  sexe: 'M' | 'F';
  profession?: string;
  telephone: string;
  email?: string;
  adresse: string;
  ville: string;
  localiteId: string;
  systemeAdhesionId: string;
  montantAdhesion: number;
  montantCotisation: number;
  parrainId?: string;
  photo?: File; // Image optionnelle pour mise à jour
}

/**
 * Réponse paginée des adhérents.
 */
export interface PagedAdherentsResponse {
  content: Adherent[];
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
