import { SystemeAdhesion } from '../../models/module-1/systeme-adhesion.model';

/**
 * Données mock : Systèmes d'adhésion
 * 4 systèmes d'adhésion standards
 */
export const MOCK_SYSTEMES_ADHESION: SystemeAdhesion[] = [
  {
    id: 'sys-001',
    code: 'INDIVIDUEL',
    libelle: 'Adhésion Individuelle',
    description: 'Adhésion pour une seule personne sans couverture familiale',
    typeSysteme: 'INDIVIDUEL',
    nombreBeneficiairesMax: 1,
    actif: true,
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },
  {
    id: 'sys-002',
    code: 'FAMILIAL',
    libelle: 'Adhésion Familiale',
    description: 'Adhésion couvrant le chef de famille et ses ayants droit (conjoint + enfants)',
    typeSysteme: 'FAMILIAL',
    nombreBeneficiairesMax: 7,
    actif: true,
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },
  {
    id: 'sys-003',
    code: 'GROUPE',
    libelle: 'Adhésion de Groupe',
    description: 'Adhésion collective pour entreprises, associations ou groupements',
    typeSysteme: 'GROUPE',
    actif: true,
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },
  {
    id: 'sys-004',
    code: 'AUTRE',
    libelle: 'Autres systèmes',
    description: 'Autres formes d\'adhésion spécifiques',
    typeSysteme: 'AUTRE',
    actif: true,
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },
];
