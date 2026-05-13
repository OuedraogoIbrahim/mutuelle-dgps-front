/**
 * Modèles pour les bordereaux inter-mutuelles
 * Gère les bordereaux entre une mutuelle prestataire (créancière) et une mutuelle bénéficiaire (débitrice)
 */

export interface BordereauInterMutuelle {
  id: string;
  mutuelleCreanciereId: string;
  mutuelleCreancierNom: string;
  mutuelleDebictriceId: string;
  mutuelleDebictriceNom: string; // Maps from API's mutuelleDébictriceNom
  dateCreation: string;
  dateDebut: string;
  dateFin: string;
  statut: StatutBordereauInterMutuelle;
  reference: string;
  nombreActes: number;
  montantTotal: number;
  montantPaye: number;
  observations: string | null;
}

export interface CreateBordereauInterMutuelleRequest {
  dateDebut: string;
  dateFin: string;
}

export interface BordereauInterMutuellePageResponse {
  content: BordereauInterMutuelle[];
  page: {
    size: number;
    number: number;
    totalElements: number;
    totalPages: number;
  };
}

export interface Paiement {
  id: string;
  montant: number;
  datePaiement: string;
  referencePaiement: string | null;
  modePaiement: string | null;
  observations: string | null;
}

export interface EnregistrerPaiementRequest {
  montant: number;
  referencePaiement?: string;
  modePaiement?: string;
  observations?: string;
}

export interface RejetBordereauRequest {
  motifRejet: string;
}

export enum StatutBordereauInterMutuelle {
  BROUILLON = 'BROUILLON',
  SOUMIS = 'SOUMIS',
  ENVOYE = 'ENVOYE',
  VALIDE = 'VALIDE',
  PARTIELLEMENT_PAYE = 'PARTIELLEMENT_PAYE',
  REMBOURSE = 'REMBOURSE',
  REJETE = 'REJETE'
}

export const STATUT_BORDEREAU_INTER_LABELS: Record<StatutBordereauInterMutuelle, string> = {
  [StatutBordereauInterMutuelle.BROUILLON]: 'Brouillon',
  [StatutBordereauInterMutuelle.SOUMIS]: 'Soumis',
  [StatutBordereauInterMutuelle.ENVOYE]: 'En attente',
  [StatutBordereauInterMutuelle.VALIDE]: 'Validé',
  [StatutBordereauInterMutuelle.PARTIELLEMENT_PAYE]: 'Partiellement payé',
  [StatutBordereauInterMutuelle.REMBOURSE]: 'Remboursé',
  [StatutBordereauInterMutuelle.REJETE]: 'Rejeté'
};

export const STATUT_BORDEREAU_INTER_COLORS: Record<StatutBordereauInterMutuelle, string> = {
  [StatutBordereauInterMutuelle.BROUILLON]: 'bg-slate-100 text-slate-800',
  [StatutBordereauInterMutuelle.SOUMIS]: 'bg-blue-100 text-blue-800',
  [StatutBordereauInterMutuelle.ENVOYE]: 'bg-blue-100 text-blue-800',
  [StatutBordereauInterMutuelle.VALIDE]: 'bg-green-100 text-green-800',
  [StatutBordereauInterMutuelle.PARTIELLEMENT_PAYE]: 'bg-yellow-100 text-yellow-800',
  [StatutBordereauInterMutuelle.REMBOURSE]: 'bg-purple-100 text-purple-800',
  [StatutBordereauInterMutuelle.REJETE]: 'bg-red-100 text-red-800'
};

export const MODES_PAIEMENT = [
  { value: 'VIREMENT', label: 'Virement bancaire' },
  { value: 'CHEQUE', label: 'Chèque' },
  { value: 'ESPECES', label: 'Espèces' },
  { value: 'MOBILE_MONEY', label: 'Mobile Money' }
];
