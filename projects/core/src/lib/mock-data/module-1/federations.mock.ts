import { Federation } from '../../models/module-1/federation.model';

/**
 * Données mock : Fédérations
 * 3 fédérations pour couvrir les principales zones du Burkina Faso
 */
export const MOCK_FEDERATIONS: Federation[] = [
  {
    id: 'fed-001',
    code: 'FENAMUBU',
    nom: 'Fédération Nationale des Mutuelles du Burkina',
    sigle: 'FENAMUBU',
    adresse: 'Avenue Kwame Nkrumah, Ouagadougou',
    siege: 'Ouagadougou',
    telephone: '+226 25 30 45 67',
    email: 'contact@fenamubu.bf',
    statut: 'ACTIVE',
    dateCreation: new Date('2015-03-15'),
    dateAgrement: new Date('2015-06-20'),
    logoUrl: '/assets/logos/fenamubu.png',
    description: 'Fédération nationale regroupant les principales unions de mutuelles du Burkina Faso',
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },
  {
    id: 'fed-002',
    code: 'FEPAM',
    nom: 'Fédération des Professionnels et Artisans Mutualistes',
    sigle: 'FEPAM',
    adresse: 'Boulevard Charles de Gaulle, Bobo-Dioulasso',
    siege: 'Bobo-Dioulasso',
    telephone: '+226 20 97 45 23',
    email: 'info@fepam.bf',
    statut: 'ACTIVE',
    dateCreation: new Date('2018-09-10'),
    dateAgrement: new Date('2018-12-05'),
    logoUrl: '/assets/logos/fepam.png',
    description: 'Fédération spécialisée dans les mutuelles professionnelles et artisanales',
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },
  {
    id: 'fed-003',
    code: 'FMCS',
    nom: 'Fédération des Mutuelles Communautaires du Sahel',
    sigle: 'FMCS',
    adresse: 'Avenue de la Nation, Dori',
    siege: 'Dori',
    telephone: '+226 24 46 78 90',
    email: 'contact@fmcs.bf',
    statut: 'ACTIVE',
    dateCreation: new Date('2020-01-20'),
    dateAgrement: new Date('2020-04-15'),
    logoUrl: '/assets/logos/fmcs.png',
    description: 'Fédération couvrant les régions du Sahel et du Nord',
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },
];
