import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { RoleService } from '../../services/role.service';
import { Role } from '../../models/role.models';
import { SuccessModalComponent } from '../../components/success-modal/success-modal.component';

@Component({
    selector: 'app-role-list',
    templateUrl: './role-list.html',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink, SuccessModalComponent]
})
export class RoleListComponent implements OnInit {
    roles: Role[] = [];
    filteredRoles: Role[] = [];
    
    selectedRole: Role | null = null;
    
    loading = false;
    error = '';
    searchTerm = '';
    Math = Math;
    dropdownOpen: string | null = null;

    // Modals
    showDeleteModal = false;
    showEditModal = false;
    showSuccessModal = false;
    successMessage = '';
    roleToDelete: Role | null = null;
    roleToEdit: Role | null = null;
    editRoleName = '';
    editRoleDescription = '';

    private roleService = inject(RoleService);
    private router = inject(Router);
    private cdr = inject(ChangeDetectorRef);

    ngOnInit() {
        this.loadRoles();
    }

    loadRoles() {
        this.loading = true;
        this.error = '';
        
        this.roleService.getAllRoles().subscribe({
            next: (roles) => {
                this.roles = roles;
                this.filteredRoles = roles;
                this.loading = false;
                this.cdr.detectChanges();
            },
            error: (err) => {
                this.error = 'Impossible de charger les rÃ´les. VÃ©rifiez votre connexion.';
                this.loading = false;
                this.cdr.detectChanges();
            }
        });
    }

    filterRoles() {
        if (!this.searchTerm) {
            this.filteredRoles = this.roles;
        } else {
            const term = this.searchTerm.toLowerCase();
            this.filteredRoles = this.roles.filter(role => 
                role.nom.toLowerCase().includes(term) ||
                role.description.toLowerCase().includes(term)
            );
        }
    }

    openEditModal(role: Role) {
        this.roleToEdit = role;
        this.editRoleName = role.nom;
        this.editRoleDescription = role.description || '';
        this.showEditModal = true;
        this.dropdownOpen = null;
    }

    closeEditModal() {
        this.showEditModal = false;
        this.roleToEdit = null;
        this.editRoleName = '';
        this.editRoleDescription = '';
    }

    confirmEdit() {
        if (!this.roleToEdit?.id || !this.editRoleName.trim()) return;

        this.loading = true;
        this.roleService.updateRole(this.roleToEdit.id, {
            nom: this.editRoleName.trim(),
            description: this.editRoleDescription.trim()
        }).subscribe({
            next: () => {
                this.loadRoles();
                this.closeEditModal();
            },
            error: (err) => {
                this.error = 'Impossible de modifier le rÃ´le.';
                this.loading = false;
                this.cdr.detectChanges();
            }
        });
    }

    openDeleteModal(role: Role) {
        this.roleToDelete = role;
        this.showDeleteModal = true;
        this.dropdownOpen = null;
    }

    closeDeleteModal() {
        this.showDeleteModal = false;
        this.roleToDelete = null;
    }

    confirmDelete() {
        if (!this.roleToDelete?.id) return;

        this.loading = true;
        this.roleService.deleteRole(this.roleToDelete.id).subscribe({
            next: () => {
                this.closeDeleteModal();
                this.successMessage = 'RÃ´le supprimÃ© avec succÃ¨s';
                this.cdr.detectChanges();
                setTimeout(() => {
                    this.showSuccessModal = true;
                    this.cdr.detectChanges();
                }, 100);
                this.loadRoles();
            },
            error: (err) => {
                this.error = 'Impossible de supprimer le rÃ´le.';
                this.loading = false;
                this.cdr.detectChanges();
            }
        });
    }

    toggleDropdown(roleId: string) {
        this.dropdownOpen = this.dropdownOpen === roleId ? null : roleId;
    }

    toggleRoleStatus(role: Role) {
        if (!role.id) return;

        const newStatus = !role.actif;
        this.dropdownOpen = null;

        this.roleService.toggleRoleStatus(role.id, newStatus).subscribe({
            next: () => {
                role.actif = newStatus;
                this.successMessage = `RÃ´le ${newStatus ? 'activÃ©' : 'dÃ©sactivÃ©'} avec succÃ¨s`;
                this.cdr.detectChanges();
                setTimeout(() => {
                    this.showSuccessModal = true;
                    this.cdr.detectChanges();
                }, 100);
            },
            error: (err) => {
                this.error = 'Impossible de modifier le statut du rÃ´le.';
                this.cdr.detectChanges();
            }
        });
    }

    navigateToCreate() {
        this.router.navigate(['/roles/new']);
    }

    closeSuccessModal() {
        this.showSuccessModal = false;
        this.cdr.detectChanges();
    }
}

