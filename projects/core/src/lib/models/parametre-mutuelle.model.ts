export interface ParametreMutuelle {
  id: string;
  code: string;
  nom: string;
  abbreviation: string | null;
  adresse: string;
  telephone: string | null;
  email: string | null;
  statut: 'ACTIVE' | 'INACTIVE' | 'SUSPENDUE';
  type: 'COMMUNAUTAIRE' | 'PROFESSIONNELLE' | 'AUTRE';
  estAgreee: boolean;
  dureeObservationMois: number | null;
  alerteNombreContact: number | null;
  alerteNombreMandatParPersonne: number | null;
  alerteDureePenaliteJours: number | null;
  regionId: string;
  regionNom: string;
  provinceId: string;
  provinceNom: string;
  communeId: string;
  communeNom: string;
  unionId: string | null;
  unionNom: string | null;
}

export interface UpdateParametreMutuelleRequest {
  nom: string;
  abbreviation?: string;
  adresse: string;
  telephone?: string;
  email?: string;
  type: 'COMMUNAUTAIRE' | 'PROFESSIONNELLE' | 'AUTRE';
  dureeObservationMois?: number;
  alerteNombreContact?: number;
  alerteNombreMandatParPersonne?: number;
  alerteDureePenaliteJours?: number;
  regionId: string;
  provinceId: string;
  communeId: string;
  unionId?: string;
}
