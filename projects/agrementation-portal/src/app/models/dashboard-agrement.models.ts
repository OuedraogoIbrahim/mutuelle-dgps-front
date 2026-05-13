export interface DashboardAgrementResponse {
    statistiquesGlobales: StatistiquesAgrement;
    demandesParStatut: DemandesParStatut[];
    demandesParMois: DemandesParMois[];
    demandesParType: DemandesParType[];
    demandesParRegion: DemandesParRegion[];
    dernieresDemandes: DerniereDemandeResume[];
}

export interface StatistiquesAgrement {
    totalDemandes: number;
    demandesEnAttente: number;
    demandesEnCours: number;
    demandesApprouvees: number;
    demandesRejetees: number;
    documentsIncomplets: number;
    tauxApprobation: number;
    delaiMoyenTraitementJours: number;
}

export interface DemandesParStatut {
    statut: string;
    nombre: number;
    pourcentage: number;
}

export interface DemandesParMois {
    mois: number;
    moisNom: string;
    annee: number;
    totalDemandes: number;
    approuvees: number;
    rejetees: number;
}

export interface DemandesParType {
    type: string;
    typeLabel: string;
    nombre: number;
    pourcentage: number;
}

export interface DemandesParRegion {
    regionId: string;
    regionNom: string;
    totalDemandes: number;
    approuvees: number;
    enAttente: number;
}

export interface DerniereDemandeResume {
    id: string;
    code: string;
    nom: string;
    type: string;
    statut: string;
    dateSoumission: string;
    regionNom: string;
}
