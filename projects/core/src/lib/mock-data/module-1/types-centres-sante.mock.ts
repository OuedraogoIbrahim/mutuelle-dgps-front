import { TypeCentreSante } from '../../models/module-1/type-centre-sante.model';

/**
 * Données mock : Types de centres de santé
 * 5 types selon la pyramide sanitaire du Burkina Faso
 */
export const MOCK_TYPES_CENTRES_SANTE: TypeCentreSante[] = [
  {
    id: 'type-cs-001',
    code: 'CSPS',
    libelle: 'Centre de Santé et de Promotion Sociale',
    description: 'Centre de santé de premier niveau (village/quartier)',
    niveau: 'PRIMAIRE',
    actif: true,
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },
  {
    id: 'type-cs-002',
    code: 'CMA',
    libelle: 'Centre Médical avec Antenne Chirurgicale',
    description: 'Centre de santé de district avec plateau technique',
    niveau: 'SECONDAIRE',
    actif: true,
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },
  {
    id: 'type-cs-003',
    code: 'CHR',
    libelle: 'Centre Hospitalier Régional',
    description: 'Hôpital régional de référence',
    niveau: 'SECONDAIRE',
    actif: true,
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },
  {
    id: 'type-cs-004',
    code: 'CHU',
    libelle: 'Centre Hospitalier Universitaire',
    description: 'Hôpital national de référence avec formation',
    niveau: 'TERTIAIRE',
    actif: true,
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },
  {
    id: 'type-cs-005',
    code: 'CLINIQUE',
    libelle: 'Clinique Privée',
    description: 'Établissement de santé privé',
    niveau: 'SECONDAIRE',
    actif: true,
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },
];
