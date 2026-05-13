export interface BeneficiairesStats {
  totalBeneficiaires: number;
  totalAdherents: number;
  totalPersonnesACharge: number;
  adherentsActifs: number;
  adherentsSuspendus: number;
  personnesAChargeActives: number;
  personnesAChargeSuspendues: number;
  nouveauxAdherentsCeMois: number;
}

export interface DashboardMutuelle {
  mutuelleId: string;
  nomMutuelle: string;
  beneficiaires: BeneficiairesStats;
  timestamp: string;
}
