export interface MoisStatsData {
  mois: number;
  montantAdhesions: number;
  montantCotisations: number;
  montantRemboursementAPaye: number;
  montantRemboursementPaye: number;
  nomMois: string;
  nombreCotisations: number;
  nombreNouvellAdhesions: number;
  nombreRemboursements: number;
  totalBeneficiaires: number;
}

export interface MutuelleStatsResponse {
  annee: number;
  moisStats: MoisStatsData[];
  mutuelleId: string;
  nomMutuelle: string;
}

// Types transformés pour le composant
export interface MoisStat {
  mois: number;
  nomMois: string;
  montant: number;
}

export interface MoisAdhesionStat {
  mois: number;
  nomMois: string;
  montant: number;
  nombre: number;
}

export interface MoisRemboursementStat {
  mois: number;
  nomMois: string;
  aRembouser: number;
  deja_rembourse: number;
}

export interface MoisBeneficiaireStat {
  mois: number;
  nomMois: string;
  nombre: number;
}

export interface CotisationsStats {
  totalAnnee: number;
  montantMoyen: number;
  montantsParMois: MoisStat[];
}

export interface AdhesionsStats {
  totalAnnee: number;
  nombreAdhesionsAnnee: number;
  montantMoyenAdhesion: number;
  montantsParMois: MoisAdhesionStat[];
}

export interface RemboursementsStats {
  montantTotalARembouser: number;
  montantDejaRembourse: number;
  montantRestantAPayer: number;
  montantsParMois: MoisRemboursementStat[];
}

export interface BeneficiairesStats {
  totalAnnee: number;
  nombrePersonnesACharge: number;
  nombreBeneficiairesAnnee: number;
  beneficiairesParMois: MoisBeneficiaireStat[];
}

export interface TransformedMutuelleStats {
  mutuelleId: string;
  nomMutuelle: string;
  annee: number;
  cotisations: CotisationsStats;
  adhesions: AdhesionsStats;
  remboursements: RemboursementsStats;
  beneficiaires: BeneficiairesStats;
}

