// Models for Dashboard API responses

export interface DashboardStats {
  mutuelles: MutuellesStats;
  utilisateurs: UtilisateursStats;
  documents: DocumentsStats;
  adherents: AdherentsStats;
  adhesions: AdhesionsStats;
  personnesACharge: PersonnesAChargeStats;
  systemesAdhesion: SystemesAdhesionStats;
}

export interface MutuellesStats {
  total: number;
  actives: number;
  suspendues: number;
  radiees: number;
  agreees: number;
  nonAgreees: number;
  parType: {
    COMMUNAUTAIRE: number;
    PROFESSIONNELLE: number;
    AUTRE: number;
  };
  parRegion: RegionMutuelleStats[];
  montantTotalCotisations: number;
  cotisationMoyenne: number;
}

export interface RegionMutuelleStats {
  regionNom: string;
  regionId: string;
  total: number;
  actives: number;
}

export interface UtilisateursStats {
  total: number;
  actifs: number;
  inactifs: number;
  parRole: {
    ADMIN: number;
    GESTIONNAIRE_MUTUELLE: number;
    AGENT_CENTRE_SANTE: number;
  };
  nouveauxCeMois: number;
}

export interface DocumentsStats {
  total: number;
  publies: number;
  brouillons: number;
  archives: number;
  parType: {
    pdf: number;
    doc: number;
    xls: number;
    autres: number;
  };
  tailleTotale: number;
  dernierUpload: string; // ISO 8601 date
}

export interface AdherentsStats {
  total: number;
  actifs: number;
  suspendus: number;
  nouveauxCeMois: number;
}

export interface AdhesionsStats {
  total: number;
  actives: number;
  enAttente: number;
  expirees: number;
  parSysteme: {
    INDIVIDUEL: number;
    FAMILIAL: number;
    COLLECTIF: number;
  };
}

export interface PersonnesAChargeStats {
  total: number;
  moyenneParAdherent: number;
  parLienParente: {
    CONJOINT: number;
    ENFANT: number;
    PARENT: number;
  };
}

export interface SystemesAdhesionStats {
  total: number;
  actifs: number;
  parMutuelle: number;
}

// Répartition géographique
export interface RepartitionGeographique {
  regions: RegionRepartition[];
  totaux: TotauxRepartition;
}

export interface RegionRepartition {
  regionId: string;
  regionNom: string;
  totalMutuelles: number;
  mutuellesActives: number;
  mutuellesAgreees: number;
  totalAdherents: number;
  provinces: ProvinceRepartition[];
}

export interface ProvinceRepartition {
  provinceId: string;
  provinceNom: string;
  totalMutuelles: number;
  mutuellesActives: number;
  communes: CommuneRepartition[];
}

export interface CommuneRepartition {
  communeId: string;
  communeNom: string;
  totalMutuelles: number;
  mutuellesActives: number;
}

export interface TotauxRepartition {
  totalMutuelles: number;
  totalAdherents: number;
  nombreRegions: number;
}

// Statistiques financières
export interface StatsFinancieres {
  cotisations: CotisationsStats;
  adherents: AdherentsFinanciersStats;
}

export interface CotisationsStats {
  montantTotal: number;
  montantMoyen: number;
  montantMedian: number;
  montantMin: number;
  montantMax: number;
  parType: {
    communautaire: TypeCotisationStats;
    professionnelle: TypeCotisationStats;
    entreprise: TypeCotisationStats;
  };
  parRegion: RegionCotisationStats[];
}

export interface TypeCotisationStats {
  total: number;
  moyenne: number;
  nombre: number;
}

export interface RegionCotisationStats {
  regionNom: string;
  total: number;
  moyenne: number;
  nombre: number;
}

export interface AdherentsFinanciersStats {
  total: number;
  cotisationMoyenneParAdherent: number;
}
