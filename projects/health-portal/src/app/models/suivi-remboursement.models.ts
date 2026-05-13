export interface SuiviRemboursementMutuelle {
  mutuelleId: string;
  mutuelleNom: string;
  mutuelleCode: string;
  nombreBordereaux: number;
  nombreBordereauxEnAttente: number;
  nombreBordereauxValides: number;
  nombreBordereauxPartiellementPayes: number;
  nombreBordereauxRembourses: number;
  montantTotalDu: number;
  montantPaye: number;
  montantRestant: number;
  tauxRemboursement: number;
}
