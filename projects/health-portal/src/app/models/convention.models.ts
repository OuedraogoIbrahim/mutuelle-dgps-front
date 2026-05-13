export interface Convention {
  id: string;
  reference: string;
  dateDebut: string;
  tauxCouverture: number;
  delaiContractuel?: number;
  fichierConvention: string | null;
  estActif: boolean;
  mutuelleId: string;
  mutuelleNom: string;
  mutuelleCode: string;
  nombreCentresSante: number;
}

export interface ConventionsResponse {
  success: boolean;
  data: Convention[];
  currentPage: number;
  totalItems: number;
  totalPages: number;
  pageSize: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

export enum StatutConvention {
  ACTIVE = 'ACTIVE',
  ALL = 'ALL'
}

export const STATUT_CONVENTION_LABELS: Record<StatutConvention, string> = {
  [StatutConvention.ACTIVE]: 'Actives',
  [StatutConvention.ALL]: 'Toutes'
};

export const STATUT_CONVENTION_COLORS: Record<string, string> = {
  active: 'bg-green-100 text-green-800',
  inactive: 'bg-slate-100 text-slate-800'
};
