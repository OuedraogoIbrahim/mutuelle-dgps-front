/**
 * Modèle : Parrain
 * Société, ONG ou personne morale qui parraine des adhérents
 */
export interface Parrain {
  id: string;
  nom: string;
  prenom: string;
  nip?: string;
  adresse?: string;
  commune?: string;
  region?: string;
  telephone?: string;
  email?: string;
  statut: 'ACTIF' | 'SUSPENDU' | 'RADIE';
  createdAt: Date;
  updatedAt: Date;
  createdBy?: string;
  updatedBy?: string;

  // Champs spécifiques au parrain
  matricule?: string;
  ville?: string;
  localite?: string;
  localiteCode?: string;
  typeParrainage?: 'INDIVIDUEL' | 'FAMILLE' | 'GROUPE';
  nombreFilleuls?: number;
}

/**
 * DTO pour la création/édition d'un parrain
 */
export interface CreateParrainDto {
  nom: string;
  prenom: string;
  nip?: string;
  adresse?: string;
  telephone?: string;
  email?: string;
  ville?: string;
  localite?: string;
  localiteCode?: string;
  typeParrainage?: 'INDIVIDUEL' | 'FAMILLE' | 'GROUPE';
  statut?: 'ACTIF' | 'SUSPENDU' | 'RADIE';
}
