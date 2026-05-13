import { Role, RolePermission } from '../../models/security/user.model';
import { MOCK_PERMISSIONS } from './permissions.mock';

/**
 * Données mock : Rôles du système
 * Basé sur DATABASE_MODEL.md - Table: roles
 */
export const MOCK_ROLES: Role[] = [
  {
    id: 'role-001',
    nom: 'Super Administrateur',
    description: 'Accès complet au système - DGPS',
    actif: true,
    createdAt: new Date('2024-01-01T08:00:00Z'),
    updatedAt: new Date('2024-01-01T08:00:00Z'),
  },
  {
    id: 'role-002',
    nom: 'Administrateur Fédération',
    description: 'Gestion d\'une fédération et ses unions',
    actif: true,
    createdAt: new Date('2024-01-01T08:00:00Z'),
    updatedAt: new Date('2024-01-01T08:00:00Z'),
  },
  {
    id: 'role-003',
    nom: 'Gestionnaire Mutuelle',
    description: 'Gestion d\'une mutuelle',
    actif: true,
    createdAt: new Date('2024-01-01T08:00:00Z'),
    updatedAt: new Date('2024-01-01T08:00:00Z'),
  },
  {
    id: 'role-004',
    nom: 'Agent Centre de Santé',
    description: 'Enregistrement des prestations',
    actif: true,
    createdAt: new Date('2024-01-01T08:00:00Z'),
    updatedAt: new Date('2024-01-01T08:00:00Z'),
  },
  {
    id: 'role-005',
    nom: 'Adhérent',
    description: 'Membre adhérent d\'une mutuelle',
    actif: true,
    createdAt: new Date('2024-01-01T08:00:00Z'),
    updatedAt: new Date('2024-01-01T08:00:00Z'),
  },
  {
    id: 'role-006',
    nom: 'Consultant',
    description: 'Accès en lecture seule',
    actif: true,
    createdAt: new Date('2024-01-01T08:00:00Z'),
    updatedAt: new Date('2024-01-01T08:00:00Z'),
  },
];

/**
 * Association Rôles-Permissions
 * Basé sur DATABASE_MODEL.md - Table: role_permissions
 */
export const MOCK_ROLE_PERMISSIONS: RolePermission[] = [
  // Super Administrateur - TOUTES LES PERMISSIONS
  ...MOCK_PERMISSIONS.map(perm => ({
    roleId: 'role-001',
    permissionId: perm.id,
    createdAt: new Date('2024-01-01T08:00:00Z'),
  })),

  // Administrateur Fédération
  { roleId: 'role-002', permissionId: 'perm-002', createdAt: new Date('2024-01-01T08:00:00Z') }, // FEDERATION_READ
  { roleId: 'role-002', permissionId: 'perm-003', createdAt: new Date('2024-01-01T08:00:00Z') }, // FEDERATION_UPDATE
  { roleId: 'role-002', permissionId: 'perm-005', createdAt: new Date('2024-01-01T08:00:00Z') }, // MUTUELLE_CREATE
  { roleId: 'role-002', permissionId: 'perm-006', createdAt: new Date('2024-01-01T08:00:00Z') }, // MUTUELLE_READ
  { roleId: 'role-002', permissionId: 'perm-007', createdAt: new Date('2024-01-01T08:00:00Z') }, // MUTUELLE_UPDATE
  { roleId: 'role-002', permissionId: 'perm-010', createdAt: new Date('2024-01-01T08:00:00Z') }, // ADHERENT_READ
  { roleId: 'role-002', permissionId: 'perm-014', createdAt: new Date('2024-01-01T08:00:00Z') }, // COTISATION_READ
  { roleId: 'role-002', permissionId: 'perm-017', createdAt: new Date('2024-01-01T08:00:00Z') }, // PRESTATION_READ
  { roleId: 'role-002', permissionId: 'perm-020', createdAt: new Date('2024-01-01T08:00:00Z') }, // CENTRE_SANTE_READ
  { roleId: 'role-002', permissionId: 'perm-031', createdAt: new Date('2024-01-01T08:00:00Z') }, // RAPPORT_READ
  { roleId: 'role-002', permissionId: 'perm-032', createdAt: new Date('2024-01-01T08:00:00Z') }, // STATISTIQUE_READ
  { roleId: 'role-002', permissionId: 'perm-034', createdAt: new Date('2024-01-01T08:00:00Z') }, // UNION_CREATE
  { roleId: 'role-002', permissionId: 'perm-035', createdAt: new Date('2024-01-01T08:00:00Z') }, // UNION_READ
  { roleId: 'role-002', permissionId: 'perm-036', createdAt: new Date('2024-01-01T08:00:00Z') }, // UNION_UPDATE
  { roleId: 'role-002', permissionId: 'perm-037', createdAt: new Date('2024-01-01T08:00:00Z') }, // UNION_DELETE
  { roleId: 'role-002', permissionId: 'perm-038', createdAt: new Date('2024-01-01T08:00:00Z') }, // TYPE_SOIN_CREATE
  { roleId: 'role-002', permissionId: 'perm-039', createdAt: new Date('2024-01-01T08:00:00Z') }, // TYPE_SOIN_READ
  { roleId: 'role-002', permissionId: 'perm-040', createdAt: new Date('2024-01-01T08:00:00Z') }, // TYPE_SOIN_UPDATE
  { roleId: 'role-002', permissionId: 'perm-041', createdAt: new Date('2024-01-01T08:00:00Z') }, // TYPE_SOIN_DELETE
  { roleId: 'role-002', permissionId: 'perm-042', createdAt: new Date('2024-01-01T08:00:00Z') }, // PACK_SOIN_CREATE
  { roleId: 'role-002', permissionId: 'perm-043', createdAt: new Date('2024-01-01T08:00:00Z') }, // PACK_SOIN_READ
  { roleId: 'role-002', permissionId: 'perm-044', createdAt: new Date('2024-01-01T08:00:00Z') }, // PACK_SOIN_UPDATE
  { roleId: 'role-002', permissionId: 'perm-045', createdAt: new Date('2024-01-01T08:00:00Z') }, // PACK_SOIN_DELETE
  { roleId: 'role-002', permissionId: 'perm-046', createdAt: new Date('2024-01-01T08:00:00Z') }, // TYPE_CENTRE_CREATE
  { roleId: 'role-002', permissionId: 'perm-047', createdAt: new Date('2024-01-01T08:00:00Z') }, // TYPE_CENTRE_READ
  { roleId: 'role-002', permissionId: 'perm-048', createdAt: new Date('2024-01-01T08:00:00Z') }, // TYPE_CENTRE_UPDATE
  { roleId: 'role-002', permissionId: 'perm-049', createdAt: new Date('2024-01-01T08:00:00Z') }, // TYPE_CENTRE_DELETE
  { roleId: 'role-002', permissionId: 'perm-050', createdAt: new Date('2024-01-01T08:00:00Z') }, // CONVENTION_CREATE
  { roleId: 'role-002', permissionId: 'perm-051', createdAt: new Date('2024-01-01T08:00:00Z') }, // CONVENTION_READ
  { roleId: 'role-002', permissionId: 'perm-052', createdAt: new Date('2024-01-01T08:00:00Z') }, // CONVENTION_UPDATE
  { roleId: 'role-002', permissionId: 'perm-053', createdAt: new Date('2024-01-01T08:00:00Z') }, // CONVENTION_DELETE

  // Gestionnaire Mutuelle
  { roleId: 'role-003', permissionId: 'perm-006', createdAt: new Date('2024-01-01T08:00:00Z') }, // MUTUELLE_READ
  { roleId: 'role-003', permissionId: 'perm-007', createdAt: new Date('2024-01-01T08:00:00Z') }, // MUTUELLE_UPDATE
  { roleId: 'role-003', permissionId: 'perm-009', createdAt: new Date('2024-01-01T08:00:00Z') }, // ADHERENT_CREATE
  { roleId: 'role-003', permissionId: 'perm-010', createdAt: new Date('2024-01-01T08:00:00Z') }, // ADHERENT_READ
  { roleId: 'role-003', permissionId: 'perm-011', createdAt: new Date('2024-01-01T08:00:00Z') }, // ADHERENT_UPDATE
  { roleId: 'role-003', permissionId: 'perm-013', createdAt: new Date('2024-01-01T08:00:00Z') }, // COTISATION_CREATE
  { roleId: 'role-003', permissionId: 'perm-014', createdAt: new Date('2024-01-01T08:00:00Z') }, // COTISATION_READ
  { roleId: 'role-003', permissionId: 'perm-015', createdAt: new Date('2024-01-01T08:00:00Z') }, // COTISATION_UPDATE
  { roleId: 'role-003', permissionId: 'perm-017', createdAt: new Date('2024-01-01T08:00:00Z') }, // PRESTATION_READ
  { roleId: 'role-003', permissionId: 'perm-020', createdAt: new Date('2024-01-01T08:00:00Z') }, // CENTRE_SANTE_READ
  { roleId: 'role-003', permissionId: 'perm-031', createdAt: new Date('2024-01-01T08:00:00Z') }, // RAPPORT_READ
  { roleId: 'role-003', permissionId: 'perm-032', createdAt: new Date('2024-01-01T08:00:00Z') }, // STATISTIQUE_READ
  { roleId: 'role-003', permissionId: 'perm-035', createdAt: new Date('2024-01-01T08:00:00Z') }, // UNION_READ
  { roleId: 'role-003', permissionId: 'perm-039', createdAt: new Date('2024-01-01T08:00:00Z') }, // TYPE_SOIN_READ
  { roleId: 'role-003', permissionId: 'perm-043', createdAt: new Date('2024-01-01T08:00:00Z') }, // PACK_SOIN_READ
  { roleId: 'role-003', permissionId: 'perm-047', createdAt: new Date('2024-01-01T08:00:00Z') }, // TYPE_CENTRE_READ
  { roleId: 'role-003', permissionId: 'perm-051', createdAt: new Date('2024-01-01T08:00:00Z') }, // CONVENTION_READ

  // Agent Centre de Santé
  { roleId: 'role-004', permissionId: 'perm-010', createdAt: new Date('2024-01-01T08:00:00Z') }, // ADHERENT_READ
  { roleId: 'role-004', permissionId: 'perm-016', createdAt: new Date('2024-01-01T08:00:00Z') }, // PRESTATION_CREATE
  { roleId: 'role-004', permissionId: 'perm-017', createdAt: new Date('2024-01-01T08:00:00Z') }, // PRESTATION_READ
  { roleId: 'role-004', permissionId: 'perm-020', createdAt: new Date('2024-01-01T08:00:00Z') }, // CENTRE_SANTE_READ
  { roleId: 'role-004', permissionId: 'perm-039', createdAt: new Date('2024-01-01T08:00:00Z') }, // TYPE_SOIN_READ
  { roleId: 'role-004', permissionId: 'perm-043', createdAt: new Date('2024-01-01T08:00:00Z') }, // PACK_SOIN_READ
  { roleId: 'role-004', permissionId: 'perm-047', createdAt: new Date('2024-01-01T08:00:00Z') }, // TYPE_CENTRE_READ
  { roleId: 'role-004', permissionId: 'perm-051', createdAt: new Date('2024-01-01T08:00:00Z') }, // CONVENTION_READ

  // Adhérent
  { roleId: 'role-005', permissionId: 'perm-006', createdAt: new Date('2024-01-01T08:00:00Z') }, // MUTUELLE_READ
  { roleId: 'role-005', permissionId: 'perm-010', createdAt: new Date('2024-01-01T08:00:00Z') }, // ADHERENT_READ (ses propres données)
  { roleId: 'role-005', permissionId: 'perm-014', createdAt: new Date('2024-01-01T08:00:00Z') }, // COTISATION_READ (ses cotisations)
  { roleId: 'role-005', permissionId: 'perm-017', createdAt: new Date('2024-01-01T08:00:00Z') }, // PRESTATION_READ (ses prestations)
  { roleId: 'role-005', permissionId: 'perm-020', createdAt: new Date('2024-01-01T08:00:00Z') }, // CENTRE_SANTE_READ
  { roleId: 'role-005', permissionId: 'perm-035', createdAt: new Date('2024-01-01T08:00:00Z') }, // UNION_READ
  { roleId: 'role-005', permissionId: 'perm-039', createdAt: new Date('2024-01-01T08:00:00Z') }, // TYPE_SOIN_READ
  { roleId: 'role-005', permissionId: 'perm-043', createdAt: new Date('2024-01-01T08:00:00Z') }, // PACK_SOIN_READ
  { roleId: 'role-005', permissionId: 'perm-047', createdAt: new Date('2024-01-01T08:00:00Z') }, // TYPE_CENTRE_READ
  { roleId: 'role-005', permissionId: 'perm-051', createdAt: new Date('2024-01-01T08:00:00Z') }, // CONVENTION_READ

  // Consultant
  { roleId: 'role-006', permissionId: 'perm-002', createdAt: new Date('2024-01-01T08:00:00Z') }, // FEDERATION_READ
  { roleId: 'role-006', permissionId: 'perm-006', createdAt: new Date('2024-01-01T08:00:00Z') }, // MUTUELLE_READ
  { roleId: 'role-006', permissionId: 'perm-010', createdAt: new Date('2024-01-01T08:00:00Z') }, // ADHERENT_READ
  { roleId: 'role-006', permissionId: 'perm-014', createdAt: new Date('2024-01-01T08:00:00Z') }, // COTISATION_READ
  { roleId: 'role-006', permissionId: 'perm-017', createdAt: new Date('2024-01-01T08:00:00Z') }, // PRESTATION_READ
  { roleId: 'role-006', permissionId: 'perm-020', createdAt: new Date('2024-01-01T08:00:00Z') }, // CENTRE_SANTE_READ
  { roleId: 'role-006', permissionId: 'perm-031', createdAt: new Date('2024-01-01T08:00:00Z') }, // RAPPORT_READ
  { roleId: 'role-006', permissionId: 'perm-032', createdAt: new Date('2024-01-01T08:00:00Z') }, // STATISTIQUE_READ
  { roleId: 'role-006', permissionId: 'perm-035', createdAt: new Date('2024-01-01T08:00:00Z') }, // UNION_READ
  { roleId: 'role-006', permissionId: 'perm-039', createdAt: new Date('2024-01-01T08:00:00Z') }, // TYPE_SOIN_READ
  { roleId: 'role-006', permissionId: 'perm-043', createdAt: new Date('2024-01-01T08:00:00Z') }, // PACK_SOIN_READ
  { roleId: 'role-006', permissionId: 'perm-047', createdAt: new Date('2024-01-01T08:00:00Z') }, // TYPE_CENTRE_READ
  { roleId: 'role-006', permissionId: 'perm-051', createdAt: new Date('2024-01-01T08:00:00Z') }, // CONVENTION_READ
];

/**
 * Enrichir les rôles avec leurs permissions
 */
export const MOCK_ROLES_WITH_PERMISSIONS: Role[] = MOCK_ROLES.map(role => ({
  ...role,
  permissions: MOCK_ROLE_PERMISSIONS
    .filter(rp => rp.roleId === role.id)
    .map(rp => MOCK_PERMISSIONS.find(p => p.id === rp.permissionId)!)
    .filter(p => p !== undefined),
}));
