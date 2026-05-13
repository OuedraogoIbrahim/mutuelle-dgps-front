/**
 * Modèles pour les actualités des organisations (Union, Federation)
 * Note: Support pour STRUCTURE_APPUI à venir
 */

export enum OrganisationActualiteStatut {
  BROUILLON = 'BROUILLON',
  SOUMIS = 'SOUMIS',
  PUBLIE = 'PUBLIE',
  REJETE = 'REJETE',
  ARCHIVE = 'ARCHIVE'
}

export enum TypeSoumettant {
  FEDERATION = 'FEDERATION',
  UNION = 'UNION'
}

export interface OrganisationsActualiteCreateDTO {
  titre: string; // 3-200 caractères
  description: string; // 10-5000 caractères
}

export interface OrganisationsActualiteUpdateDTO {
  titre?: string; // 3-200 caractères
  description?: string; // 10-5000 caractères
  statut?: OrganisationActualiteStatut;
  // Note: l'image est envoyée via multipart form data, pas dans le JSON
}

export interface OrganisationsActualiteDTO {
  id: string;
  titre: string;
  description: string;
  image?: string;
  createdAt: string;
  updatedAt: string;
  statut: OrganisationActualiteStatut;
  motifRejet?: string;
  dateValidite?: string | null;
  typeSoumettant: TypeSoumettant;
  soumettantId: string;
  soumettantNom: string;
}

export interface OrganisationsActualitesResponse {
  success: boolean;
  message: string;
  data: OrganisationsActualiteDTO[];
  totalElements: number;
  totalPages: number;
  currentPage: number;
}

export interface OrganisationsActualiteSingleResponse {
  success: boolean;
  message: string;
  data: OrganisationsActualiteDTO;
}

export interface OrganisationsActualiteDeleteResponse {
  success: boolean;
  message: string;
}
