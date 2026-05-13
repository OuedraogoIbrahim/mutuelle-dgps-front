import { TypeSoin } from '../../models/module-1/type-soin.model';

/**
 * Données mock : Types de soins
 * 4 types de soins principaux
 */
export const MOCK_TYPES_SOINS: TypeSoin[] = [
  {
    id: 'type-001',
    code: 'AMBULATOIRE',
    libelle: 'Soins Ambulatoires',
    description: 'Consultations externes, soins sans hospitalisation',
    ordre: 1,
    actif: true,
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },
  {
    id: 'type-002',
    code: 'HOSPITALISATION',
    libelle: 'Hospitalisation',
    description: 'Soins avec hébergement, interventions chirurgicales',
    ordre: 2,
    actif: true,
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },
  {
    id: 'type-003',
    code: 'MATERNITE',
    libelle: 'Maternité',
    description: 'Soins prénatals, accouchement, post-partum',
    ordre: 3,
    actif: true,
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },
  {
    id: 'type-004',
    code: 'EVACUATION',
    libelle: 'Évacuation Sanitaire',
    description: 'Transfert vers structures spécialisées, urgences',
    ordre: 4,
    actif: true,
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },
];
