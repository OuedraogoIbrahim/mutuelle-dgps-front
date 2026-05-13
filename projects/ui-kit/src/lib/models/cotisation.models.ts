export interface PaiementSoinDTO {
    adhesionId: string;      // UUID du contrat d'adhésion
    packId: string;          // UUID du pack concerné
    personneId: string;      // ID adhérent ou bénéficiaire
    isAdherent: boolean;     // true = titulaire, false = ayant-droit
    annee: number;           // Année concernée (ex: 2026)
    transactionId: string;   // Code paiement Mobile Money
}
