export interface PersonneACharge {
  id: string;
  matricule?: string;
  adherentId: string;
  adherentNom: string;
  adherentPrenom: string;
  adherentMatricule: string;
  nom: string;
  prenom: string;
  sexe: 'M' | 'F';
  localiteId?: string;
  localiteNom?: string;
  situationMatrimoniale?: string;
  lieuNaissance?: string;
  dateNaissance?: string;
  dateAdhesion?: string;
  adresse?: string;
  telephone?: string;
  email?: string;
  fonction?: string;
  lienParente: string;
  parrainId?: string | null;
  parrainMatricule?: string | null;
  parrainNom?: string | null;
  photoUrl?: string | null;
  statut: 'ACTIF' | 'INACTIF';
  statutCotisante?: 'à jour' | 'non à jour';
  createdAt: string;
  updatedAt: string;
}

export interface CreatePersonneAChargeRequest {
  adherentId: string;
  nom: string;
  prenom: string;
  sexe: 'M' | 'F';
  localiteId?: string;
  situationMatrimoniale?: string;
  lieuNaissance?: string;
  dateNaissance?: string;
  dateAdhesion?: string;
  adresse?: string;
  telephone?: string;
  email?: string;
  fonction?: string;
  lienParente: string;
  parrainId?: string;
  photo: File;
}

export interface UpdatePersonneAChargeRequest {
  nom?: string;
  prenom?: string;
  sexe?: 'M' | 'F';
  localiteId?: string;
  situationMatrimoniale?: string;
  lieuNaissance?: string;
  dateNaissance?: string;
  dateAdhesion?: string;
  adresse?: string;
  telephone?: string;
  email?: string;
  fonction?: string;
  lienParente?: string;
  parrainId?: string;
  statut?: 'ACTIF' | 'INACTIF';
  photo?: File;
}

export interface PagedPersonnesAChargeResponse {
  content: PersonneACharge[];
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
      sorted: boolean;
      unsorted: boolean;
      empty: boolean;
    };
  };
  last: boolean;
  first: boolean;
  numberOfElements: number;
  empty: boolean;
}
