export type StatutActualite = 'BROUILLON' | 'SOUMIS' | 'PUBLIE' | 'REJETE' | 'ARCHIVE';

export interface ActualiteAdmin {
  id: string;
  titre: string;
  description: string;
  image: string | null;
  statut: StatutActualite;
  motifRejet: string | null;
  dateValidite?: string | null;
  // Champs pour type MUTUELLE
  mutuelleId?: string | null;
  mutuelleNom?: string;
  // Champs pour type FEDERATION
  federationNom?: string;
  // Champs pour type UNION
  unionNom?: string;
  // Champs pour type STRUCTURE_APPUI
  structureAppuiNom?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ActualiteAdminPageResponse {
  content: ActualiteAdmin[];
  page: {
    number: number;
    size: number;
    totalElements: number;
    totalPages: number;
  };
}

export interface RejetActualiteRequest {
  motifRejet: string;
}

export interface ValidationActualiteRequest {
  dateValidite: string;
}
