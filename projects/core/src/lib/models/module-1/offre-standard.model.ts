/**
 * Modèle : Offre Standard Mutuelle
 * Prestations de base couvertes par la cotisation standard d'une mutuelle
 */
export interface OffreStandardMutuelle {
  id: string;
  mutuelleId: string;
  prestationId: string;
  tauxCouverture: number;
  plafondAnnuel?: number;
  plafondParActe?: number;
  nombreActesMax?: number;
  ticketModerateur?: number;
  actif: boolean;
  createdAt: Date;
  updatedAt: Date;

  // Relations
  mutuelle?: any;
  prestation?: any;
}

/**
 * DTO pour la configuration d'une offre standard
 */
export interface ConfigOffreStandardDto {
  prestationId: string;
  tauxCouverture: number;
  plafondAnnuel?: number;
  plafondParActe?: number;
  nombreActesMax?: number;
  ticketModerateur?: number;
  actif: boolean;
}
