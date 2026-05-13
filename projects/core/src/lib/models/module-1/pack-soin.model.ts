/**
 * Modèle : Pack de Soins
 * Pack optionnel de services supplémentaires proposé par une mutuelle
 */
export interface PackSoin {
  id: string;
  mutuelleId: string;
  code: string;
  nom: string;
  description?: string;
  montant?: number;
  tarifMensuel?: number;
  tarifTrimestriel?: number;
  tarifSemestriel?: number;
  tarifAnnuel?: number;
  cumulable?: boolean;
  actif: boolean;
  createdAt: Date;
  updatedAt: Date;

  // Relations
  mutuelle?: any;
  prestations?: PrestationPack[];
}

/**
 * Modèle : Association Pack-Prestation
 * Prestations incluses dans un pack avec leurs conditions
 */
export interface PrestationPack {
  id: string;
  packSoinId: string;
  prestationId: string;
  tauxCouverture: number;
  plafondAnnuel?: number;
  plafondParActe?: number;
  nombreActesMax?: number;
  ticketModerateur?: number;
  createdAt: Date;
  updatedAt: Date;

  // Relations
  packSoin?: PackSoin;
  prestation?: any;
}

/**
 * DTO pour la création d'un pack de soins
 */
export interface CreatePackSoinDto {
  mutuelleId: string;
  code: string;
  nom: string;
  description?: string;
  tarifMensuel?: number;
  tarifTrimestriel?: number;
  tarifSemestriel?: number;
  tarifAnnuel?: number;
  cumulable: boolean;
  actif: boolean;
}

/**
 * DTO pour la mise à jour d'un pack de soins
 */
export interface UpdatePackSoinDto extends Partial<CreatePackSoinDto> {}

/**
 * DTO pour l'ajout d'une prestation à un pack
 */
export interface AddPrestationToPackDto {
  prestationId: string;
  tauxCouverture: number;
  plafondAnnuel?: number;
  plafondParActe?: number;
  nombreActesMax?: number;
  ticketModerateur?: number;
}
