import { TypeSoin } from "./type-soin.model";

/**
 * Modèle : Prestation
 * Acte ou service de santé du catalogue national
 */
export interface Prestation {
  id: string;
  typeSoinId: string;
  code: string;
  libelle: string;
  description?: string;
  categoriePrestation: 'CONSULTATION' | 'EXAMEN' | 'HOSPITALISATION' | 'PHARMACIE' | 'AUTRE';
  prixReference?: number;
  unite?: string;
  actif: boolean;
  createdAt: Date;
  updatedAt: Date;

  // Relations
  typeSoin?: TypeSoin;
}

/**
 * DTO pour la création d'une prestation
 */
export interface CreatePrestationDto {
  typeSoinId: string;
  code: string;
  libelle: string;
  description?: string;
  categoriePrestation: 'CONSULTATION' | 'EXAMEN' | 'HOSPITALISATION' | 'PHARMACIE' | 'AUTRE';
  prixReference?: number;
  unite?: string;
  actif: boolean;
}

/**
 * DTO pour la mise à jour d'une prestation
 */
export interface UpdatePrestationDto extends Partial<CreatePrestationDto> {}
