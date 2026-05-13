/**
 * Modèles : Mutuelles
 * Basé sur DATABASE_MODEL.md et MIGRATION_TABLE_MUTUELLES.md
 */

/**
 * Type de mutuelle selon la nomenclature nationale
 */
export type TypeMutuelle = 'PROFESSIONNELLE' | 'COMMUNAUTAIRE' | 'INITIATIVE_MUTUALISTE';

/**
 * Statut de la mutuelle
 */
export type StatutMutuelle = 'EN_ETUDE' | 'ACTIVE' | 'SUSPENDUE' | 'RADIEE' | 'DISSOUTE';

/**
 * Modèle de base : Mutuelle
 */
export interface Mutuelle {
  id: string;
  code: string;
  nom: string;
  sigle?: string;
  adresse?: string;
  siege?: string;
  telephone?: string;
  email?: string;
  type: TypeMutuelle;
  
  // Relations
  union_id?: string;
  federation_id?: string;
  mutuelle_parente_id?: string;
  localite_id?: string;
  
  // Paramètres
  montant_cotisation_base: number;
  duree_observation_jours: number;
  nombre_adherents_min?: number;
  zone_couverture?: string;
  population_cible?: string;
  
  // Statut et agrément
  statut: StatutMutuelle;
  date_creation: Date;
  
  // Agrément officiel DGPS
  is_agree: boolean;                    // Mutuelle agréée ou non
  date_agrement?: Date;                 // Date d'obtention de l'agrément
  numero_agrement?: string;             // Numéro d'agrément DGPS
  date_expiration_agrement?: Date;      // Date d'expiration de l'agrément (renouvellement périodique)
  
  // Médias
  logo_url?: string;
  description?: string;
  
  // Mutuelle fille
  is_mutuelle_fille: boolean;
  centre_sante_rattachement_id?: string;
  
  // Champs spécifiques par type (optionnels)
  secteur_activite?: string;        // PROFESSIONNELLE
  corps_metier?: string;             // PROFESSIONNELLE
  organisation_promotrice?: string;  // INITIATIVE_MUTUALISTE
  statut_juridique?: string;         // INITIATIVE_MUTUALISTE
  zone_geographique?: string;        // COMMUNAUTAIRE
  communaute_cible?: string;         // COMMUNAUTAIRE
  
  // Audit
  created_at: Date;
  updated_at: Date;
  created_by?: string;
  updated_by?: string;
}

/**
 * Mutuelle Professionnelle
 * Regroupe des personnes exerçant le même métier
 */
export interface MutuelleProfessionnelle extends Mutuelle {
  type: 'PROFESSIONNELLE';
  secteur_activite: string;     // Obligatoire
  corps_metier?: string;
  population_cible: string;      // Groupe professionnel
}

/**
 * Mutuelle Communautaire
 * Basée sur une communauté géographique
 */
export interface MutuelleCommunautaire extends Mutuelle {
  type: 'COMMUNAUTAIRE';
  zone_geographique: string;     // Obligatoire
  communaute_cible: string;      // Obligatoire
  localite_id: string;           // Obligatoire
  zone_couverture?: string;
}

/**
 * Initiative Mutualiste
 * Initiée par une organisation externe
 */
export interface InitiativeMutualiste extends Mutuelle {
  type: 'INITIATIVE_MUTUALISTE';
  organisation_promotrice: string;  // Obligatoire
  statut_juridique?: string;
  population_cible: string;         // Groupe bénéficiaire
  description: string;              // Contexte et objectifs
}

/**
 * DTO de base pour création de mutuelle
 */
export interface CreateMutuelleDto {
  code: string;
  nom: string;
  sigle?: string;
  adresse?: string;
  siege?: string;
  telephone?: string;
  email?: string;
  type: TypeMutuelle;
  union_id?: string;
  federation_id?: string;
  mutuelle_parente_id?: string;
  localite_id?: string;
  montant_cotisation_base: number;
  duree_observation_jours?: number;
  nombre_adherents_min?: number;
  zone_couverture?: string;
  population_cible?: string;
  statut?: StatutMutuelle;
  date_creation: Date;
  is_agree?: boolean;
  date_agrement?: Date;
  numero_agrement?: string;
  date_expiration_agrement?: Date;
  logo_url?: string;
  description?: string;
  is_mutuelle_fille?: boolean;
  centre_sante_rattachement_id?: string;
}

/**
 * DTO pour création de Mutuelle Professionnelle
 */
export interface CreateMutuelleProfessionnelleDto extends CreateMutuelleDto {
  type: 'PROFESSIONNELLE';
  secteur_activite: string;
  corps_metier?: string;
  population_cible: string;
}

/**
 * DTO pour création de Mutuelle Communautaire
 */
export interface CreateMutuelleCommunautaireDto extends CreateMutuelleDto {
  type: 'COMMUNAUTAIRE';
  zone_geographique: string;
  communaute_cible: string;
  localite_id: string;
}

/**
 * DTO pour création d'Initiative Mutualiste
 */
export interface CreateInitiativeMutualisteDto extends CreateMutuelleDto {
  type: 'INITIATIVE_MUTUALISTE';
  organisation_promotrice: string;
  statut_juridique?: string;
  population_cible: string;
  description: string;
}

/**
 * DTO pour mise à jour
 */
export interface UpdateMutuelleDto extends Partial<CreateMutuelleDto> {}
export interface UpdateMutuelleProfessionnelleDto extends Partial<CreateMutuelleProfessionnelleDto> {}
export interface UpdateMutuelleCommunautaireDto extends Partial<CreateMutuelleCommunautaireDto> {}
export interface UpdateInitiativeMutualisteDto extends Partial<CreateInitiativeMutualisteDto> {}

/**
 * Statistiques par type de mutuelle
 */
export interface StatistiquesMutuelles {
  total: number;
  par_type: {
    professionnelle: number;
    communautaire: number;
    initiative_mutualiste: number;
  };
  par_statut: {
    en_etude: number;
    active: number;
    suspendue: number;
    radiee: number;
    dissoute: number;
  };
  par_agrement: {
    agreees: number;
    non_agreees: number;
    en_attente: number;
  };
  total_adherents: number;
  total_femmes: number;
  total_hommes: number;
  moyenne_adherents_par_mutuelle: number;
}

/**
 * Secteurs d'activité pour mutuelles professionnelles
 */
export const SECTEURS_ACTIVITE = [
  'Agriculture',
  'Élevage',
  'Pêche',
  'Artisanat',
  'Commerce',
  'Transport',
  'Éducation',
  'Santé',
  'Administration Publique',
  'Services',
  'Industrie',
  'BTP (Bâtiment et Travaux Publics)',
  'Mines et Carrières',
  'Tourisme et Hôtellerie',
  'Télécommunications',
  'Banque et Assurance',
  'Autre',
] as const;

/**
 * Corps de métiers courants
 */
export const CORPS_METIERS = [
  'Enseignants',
  'Personnel de Santé',
  'Fonctionnaires',
  'Chauffeurs',
  'Agriculteurs',
  'Éleveurs',
  'Commerçants',
  'Artisans',
  'Ouvriers',
  'Agents de Sécurité',
  'Personnel Hôtelier',
  'Mécaniciens',
  'Maçons',
  'Menuisiers',
  'Couturiers',
  'Coiffeurs',
  'Autre',
] as const;

/**
 * Statuts juridiques pour initiatives mutualistes
 */
export const STATUTS_JURIDIQUES = [
  'Association Loi 1901',
  'Groupement d\'Intérêt Économique (GIE)',
  'Groupement',
  'ONG',
  'Projet',
  'Coopérative',
  'Autre',
] as const;
