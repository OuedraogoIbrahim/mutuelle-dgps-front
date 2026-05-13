export interface ParRoleUtilisateurs {
    ADMIN_DGPS?: number;
    AGENT_CENTRE?: number;
    GESTIONNAIRE_MUTUELLE?: number;
    SECRETARIAT_COTEMS?: number;
    UTILISATEUR_COTEMS?: number;
    VALIDATEUR_AGREMENT?: number;
    ADMINISTRATEUR?: number;
    [key: string]: number | undefined;
}

export interface Utilisateurs {
    total: number;
    actifs: number;
    inactifs: number;
    parRole: ParRoleUtilisateurs;
    nouveauxCeMois: number;
}

export interface CentresSante {
    total: number;
    actifs: number;
    inactifs: number;
    parStatut: {
        ACTIF?: number;
        INACTIF?: number;
        [key: string]: number | undefined;
    };
}

export interface Conventions {
    total: number;
    actives: number;
    inactives: number;
    parStatut: {
        ACTIVE?: number;
        [key: string]: number | undefined;
    };
}

export interface StatistiquesGlobales {
    // Mutuelles
    totalMutuelles: number;
    totalMutuellesAgrees: number;
    totalMutuellesNonAgrees: number;
    
    // Structures faîtières
    totalFederations: number;
    totalUnions: number;
    
    // Géographie
    totalRegions: number;
    totalProvinces: number;
    totalCommunes: number;
    
    // Effectifs
    totalAdherents: number;
    totalPersonnesACharge: number;
    totalParrains: number;
    
    // Structures d'accompagnement
    totalStructuresAccompagnement: number;
    
    // Gestion - Utilisateurs
    utilisateurs: Utilisateurs;
    
    // Ressources - Centres de Santé et Conventions
    centresSante: CentresSante;
    conventions: Conventions;
}

export interface DonneesMensuelles {
    mois: string;
    moisNom: string;
    nombreAdherents: number;
}

export interface DonneesBeneficiairesMensuelles {
    mois: string;
    moisNom: string;
    nombre: number;
}

export interface AdherentsSixDerniersMois {
    donnees: DonneesMensuelles[];
}

export interface BeneficiairesSixDerniersMois {
    donnees: DonneesBeneficiairesMensuelles[];
}

export interface MutuellesParCategorie {
    communautaire: number;
    professionnelle: number;
    initiativeMutualiste: number;
    autre: number;
}

export interface RegionMutuelles {
    regionNom: string;
    nombreMutuelles: number;
}

export interface CotisationMensuelle {
    mois: string;
    moisNom: string;
    montantTotal: number;
}

export interface MutuelleBeneficiaires {
    mutuelleId: string;
    mutuelleNom: string;
    nombreBeneficiaires: number;
    nombreAdherents: number;
    nombrePersonnesACharge: number;
}

export interface MutuelleCotisations {
    mutuelleId: string;
    mutuelleNom: string;
    montantCotisationPaye: number;
}

export interface PrestationMensuelle {
    moisCode: string;
    moisNom: string;
    montantTotal: number;
    partBeneficiaire: number;
    partMutuelle: number;
}

export interface PrestationsStats {
    donnees: PrestationMensuelle[];
}

export interface DashboardAdminResponse {
    statistiquesGlobales: StatistiquesGlobales;
    adherentsSixDerniersMois: AdherentsSixDerniersMois;
    beneficiairesSixDerniersMois: BeneficiairesSixDerniersMois;
    cotisationsParMois: CotisationMensuelle[];
    mutuellesParCategorie: MutuellesParCategorie;
    regionsAvecPlusDeMutuelles: RegionMutuelles[];
    topMutuellesBeneficiaires: MutuelleBeneficiaires[];
    topMutellesCotisations: MutuelleCotisations[];
    prestationsStats?: PrestationsStats;
    timestamp: string;
}
