import { ConventionMutuelleCentre } from "../../models/module-1";

/**
 * Données mock : Conventions
 * 25 conventions entre mutuelles et centres de santé
 */
export const MOCK_CONVENTIONS: ConventionMutuelleCentre[] = [
  // Conventions CHU (Mutuelles importantes)
  {
    id: 'conv-001',
    mutuelleId: 'mut-001', // MLB-KDG
    centreSanteId: 'cs-001', // CHU-YO
    numeroConvention: 'CONV-2023-001',
    dateDebut: new Date('2023-01-01'),
    dateFin: new Date('2025-12-31'),
    statut: 'ACTIVE',
    tauxCouvertureGeneral: 80,
    delaiPaiement: 30,
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },
  {
    id: 'conv-002',
    mutuelleId: 'mut-003', // MSS-BOBO
    centreSanteId: 'cs-002', // CHU-SOURO
    numeroConvention: 'CONV-2023-002',
    dateDebut: new Date('2023-01-15'),
    dateFin: new Date('2025-12-31'),
    statut: 'ACTIVE',
    tauxCouvertureGeneral: 85,
    delaiPaiement: 30,
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },
  {
    id: 'conv-003',
    mutuelleId: 'mut-012', // MTR
    centreSanteId: 'cs-001', // CHU-YO
    numeroConvention: 'CONV-2023-003',
    dateDebut: new Date('2023-02-01'),
    dateFin: new Date('2025-12-31'),
    statut: 'ACTIVE',
    tauxCouvertureGeneral: 75,
    delaiPaiement: 45,
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },

  // Conventions CHR
  {
    id: 'conv-004',
    mutuelleId: 'mut-001', // MLB-KDG
    centreSanteId: 'cs-003', // CHR-KDG
    numeroConvention: 'CONV-2023-004',
    dateDebut: new Date('2023-03-01'),
    dateFin: new Date('2025-12-31'),
    statut: 'ACTIVE',
    tauxCouvertureGeneral: 85,
    delaiPaiement: 30,
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },
  {
    id: 'conv-005',
    mutuelleId: 'mut-008', // MKO
    centreSanteId: 'cs-004', // CHR-OHG
    numeroConvention: 'CONV-2023-005',
    dateDebut: new Date('2023-03-15'),
    dateFin: new Date('2025-12-31'),
    statut: 'ACTIVE',
    tauxCouvertureGeneral: 80,
    delaiPaiement: 30,
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },
  {
    id: 'conv-006',
    mutuelleId: 'mut-006', // MBY-TNK
    centreSanteId: 'cs-005', // CHR-TNK
    numeroConvention: 'CONV-2023-006',
    dateDebut: new Date('2023-04-01'),
    dateFin: new Date('2025-12-31'),
    statut: 'ACTIVE',
    tauxCouvertureGeneral: 80,
    delaiPaiement: 30,
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },

  // Conventions CMA
  {
    id: 'conv-007',
    mutuelleId: 'mut-002', // MTT-SGU
    centreSanteId: 'cs-006', // CMA-REO
    numeroConvention: 'CONV-2023-007',
    dateDebut: new Date('2023-05-01'),
    dateFin: new Date('2025-12-31'),
    statut: 'ACTIVE',
    tauxCouvertureGeneral: 85,
    delaiPaiement: 30,
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },
  {
    id: 'conv-008',
    mutuelleId: 'mut-004', // MWP-HOU
    centreSanteId: 'cs-007', // CMA-HOU
    numeroConvention: 'CONV-2023-008',
    dateDebut: new Date('2023-05-15'),
    dateFin: new Date('2025-12-31'),
    statut: 'ACTIVE',
    tauxCouvertureGeneral: 85,
    delaiPaiement: 30,
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },
  {
    id: 'conv-009',
    mutuelleId: 'mut-014', // MSD
    centreSanteId: 'cs-008', // CMA-DOR
    numeroConvention: 'CONV-2023-009',
    dateDebut: new Date('2023-06-01'),
    dateFin: new Date('2025-12-31'),
    statut: 'ACTIVE',
    tauxCouvertureGeneral: 80,
    delaiPaiement: 45,
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },
  {
    id: 'conv-010',
    mutuelleId: 'mut-016', // MSF
    centreSanteId: 'cs-009', // CMA-FDN
    numeroConvention: 'CONV-2023-010',
    dateDebut: new Date('2023-06-15'),
    dateFin: new Date('2025-12-31'),
    statut: 'ACTIVE',
    tauxCouvertureGeneral: 80,
    delaiPaiement: 45,
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },

  // Conventions CSPS
  {
    id: 'conv-011',
    mutuelleId: 'mut-018', // MYO
    centreSanteId: 'cs-010', // CSPS-GOU
    numeroConvention: 'CONV-2023-011',
    dateDebut: new Date('2023-07-01'),
    dateFin: new Date('2025-12-31'),
    statut: 'ACTIVE',
    tauxCouvertureGeneral: 90,
    delaiPaiement: 30,
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },
  {
    id: 'conv-012',
    mutuelleId: 'mut-003', // MSS-BOBO
    centreSanteId: 'cs-011', // CSPS-KUA
    numeroConvention: 'CONV-2023-012',
    dateDebut: new Date('2023-07-15'),
    dateFin: new Date('2025-12-31'),
    statut: 'ACTIVE',
    tauxCouvertureGeneral: 90,
    delaiPaiement: 30,
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },
  {
    id: 'conv-013',
    mutuelleId: 'mut-009', // MNY
    centreSanteId: 'cs-012', // CSPS-YAK
    numeroConvention: 'CONV-2023-013',
    dateDebut: new Date('2023-08-01'),
    dateFin: new Date('2025-12-31'),
    statut: 'ACTIVE',
    tauxCouvertureGeneral: 90,
    delaiPaiement: 30,
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },

  // Conventions Cliniques privées
  {
    id: 'conv-014',
    mutuelleId: 'mut-010', // MAO
    centreSanteId: 'cs-013', // CLI-SCHIP
    numeroConvention: 'CONV-2023-014',
    dateDebut: new Date('2023-09-01'),
    dateFin: new Date('2025-12-31'),
    statut: 'ACTIVE',
    tauxCouvertureGeneral: 70,
    delaiPaiement: 30,
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },
  {
    id: 'conv-015',
    mutuelleId: 'mut-020', // MDF
    centreSanteId: 'cs-013', // CLI-SCHIP
    numeroConvention: 'CONV-2023-015',
    dateDebut: new Date('2023-09-15'),
    dateFin: new Date('2025-12-31'),
    statut: 'ACTIVE',
    tauxCouvertureGeneral: 75,
    delaiPaiement: 30,
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },
  {
    id: 'conv-016',
    mutuelleId: 'mut-018', // MYO
    centreSanteId: 'cs-014', // CLI-YAGMA
    numeroConvention: 'CONV-2023-016',
    dateDebut: new Date('2023-10-01'),
    dateFin: new Date('2025-12-31'),
    statut: 'ACTIVE',
    tauxCouvertureGeneral: 70,
    delaiPaiement: 30,
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },
  {
    id: 'conv-017',
    mutuelleId: 'mut-005', // MCB
    centreSanteId: 'cs-015', // CLI-LAAFI
    numeroConvention: 'CONV-2023-017',
    dateDebut: new Date('2023-10-15'),
    dateFin: new Date('2025-12-31'),
    statut: 'ACTIVE',
    tauxCouvertureGeneral: 70,
    delaiPaiement: 30,
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },

  // Conventions multiples (mutuelles avec plusieurs centres)
  {
    id: 'conv-018',
    mutuelleId: 'mut-001', // MLB-KDG
    centreSanteId: 'cs-006', // CMA-REO
    numeroConvention: 'CONV-2023-018',
    dateDebut: new Date('2023-11-01'),
    dateFin: new Date('2025-12-31'),
    statut: 'ACTIVE',
    tauxCouvertureGeneral: 85,
    delaiPaiement: 30,
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },
  {
    id: 'conv-019',
    mutuelleId: 'mut-003', // MSS-BOBO
    centreSanteId: 'cs-007', // CMA-HOU
    numeroConvention: 'CONV-2023-019',
    dateDebut: new Date('2023-11-15'),
    dateFin: new Date('2025-12-31'),
    statut: 'ACTIVE',
    tauxCouvertureGeneral: 80,
    delaiPaiement: 30,
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },
  {
    id: 'conv-020',
    mutuelleId: 'mut-012', // MTR
    centreSanteId: 'cs-013', // CLI-SCHIP
    numeroConvention: 'CONV-2023-020',
    dateDebut: new Date('2023-12-01'),
    dateFin: new Date('2025-12-31'),
    statut: 'ACTIVE',
    tauxCouvertureGeneral: 70,
    delaiPaiement: 45,
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },

  // Conventions supplémentaires
  {
    id: 'conv-021',
    mutuelleId: 'mut-011', // MCT
    centreSanteId: 'cs-010', // CSPS-GOU
    numeroConvention: 'CONV-2024-001',
    dateDebut: new Date('2024-01-01'),
    dateFin: new Date('2025-12-31'),
    statut: 'ACTIVE',
    tauxCouvertureGeneral: 85,
    delaiPaiement: 30,
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },
  {
    id: 'conv-022',
    mutuelleId: 'mut-013', // MTM
    centreSanteId: 'cs-001', // CHU-YO
    numeroConvention: 'CONV-2024-002',
    dateDebut: new Date('2024-01-15'),
    dateFin: new Date('2025-12-31'),
    statut: 'ACTIVE',
    tauxCouvertureGeneral: 75,
    delaiPaiement: 45,
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },
  {
    id: 'conv-023',
    mutuelleId: 'mut-007', // MSZ
    centreSanteId: 'cs-005', // CHR-TNK
    numeroConvention: 'CONV-2024-003',
    dateDebut: new Date('2024-02-01'),
    dateFin: new Date('2025-12-31'),
    statut: 'ACTIVE',
    tauxCouvertureGeneral: 80,
    delaiPaiement: 30,
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },
  {
    id: 'conv-024',
    mutuelleId: 'mut-015', // MDS
    centreSanteId: 'cs-008', // CMA-DOR
    numeroConvention: 'CONV-2024-004',
    dateDebut: new Date('2024-02-15'),
    dateFin: new Date('2025-12-31'),
    statut: 'ACTIVE',
    tauxCouvertureGeneral: 80,
    delaiPaiement: 45,
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },
  {
    id: 'conv-025',
    mutuelleId: 'mut-017', // MBS
    centreSanteId: 'cs-009', // CMA-FDN
    numeroConvention: 'CONV-2024-005',
    dateDebut: new Date('2024-03-01'),
    dateFin: new Date('2025-12-31'),
    statut: 'ACTIVE',
    tauxCouvertureGeneral: 80,
    delaiPaiement: 45,
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },
];

