export type StatutActualite = 'BROUILLON' | 'SOUMIS' | 'PUBLIE' | 'ARCHIVE';

export interface Actualite {
  id: string;
  titre: string;
  description: string;
  image: string | null;
  statut: StatutActualite;
  mutuelleId: string;
  mutuelleNom: string;
  dateValidite: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateActualiteRequest {
  titre: string;
  description: string;
  image?: string;
}

export interface UpdateActualiteRequest {
  titre: string;
  description: string;
  image?: string;
}

export interface ActualitePageResponse {
  content: Actualite[];
  page: {
    number: number;
    size: number;
    totalElements: number;
    totalPages: number;
  };
}
