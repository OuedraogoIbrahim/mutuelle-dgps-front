import { TypeCentreSante } from "./type-centre-sante.model";

/**
 * Modèle : Centre de Santé
 * Structure de santé partenaire des mutuelles
 */
export interface CentreSante {
  id: string;
  typeCentreSanteId: string;
  code: string;
  nom: string;
  regionId?: string;
  provinceId?: string;
  communeId?: string;
  localiteId?: string;
  adresse?: string;
  telephone?: string;
  email?: string;
  latitude?: number;
  longitude?: number;
  statut: 'ACTIF' | 'INACTIF' | 'FERME';
  dateMiseEnService?: Date;
  responsable?: string;
  createdAt: Date;
  updatedAt: Date;

  // Relations
  typeCentreSante?: TypeCentreSante;
  region?: any;
  province?: any;
  commune?: any;
  localite?: any;
}

/**
 * DTO pour la création d'un centre de santé
 */
export interface CreateCentreSanteDto {
  typeCentreSanteId: string;
  code: string;
  nom: string;
  regionId?: string;
  provinceId?: string;
  communeId?: string;
  localiteId?: string;
  adresse?: string;
  telephone?: string;
  email?: string;
  latitude?: number;
  longitude?: number;
  statut: 'ACTIF' | 'INACTIF' | 'FERME';
  dateMiseEnService?: Date;
  responsable?: string;
}

/**
 * DTO pour la mise à jour d'un centre de santé
 */
export interface UpdateCentreSanteDto extends Partial<CreateCentreSanteDto> {}
