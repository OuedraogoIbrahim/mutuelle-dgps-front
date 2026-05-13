export interface DashboardBeneficiaires {
  totalAdherents: number;
  adherentsHommes: number;
  adherentsFemmes: number;
  totalPersonnesACharge: number;
  personnesAChargeHommes: number;
  personnesAChargeFemmes: number;
  totalBeneficiaires: number;
  totalHommes: number;
  totalFemmes: number;
}

export interface DashboardFinances {
  montantAdhesionsAnneeEnCours: number;
  montantCotisationsAnneeEnCours: number;
  montantTotalRemboursements: number;
  montantDejaRembourse: number;
  montantRestantAPayer: number;
}

export interface DashboardResponse {
  nomMutuelle: string;
  beneficiaires: DashboardBeneficiaires;
  finances: DashboardFinances;
}
