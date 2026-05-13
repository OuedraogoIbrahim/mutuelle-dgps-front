import { Component, OnInit, inject, ChangeDetectorRef, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { UserService } from '../../services/user.service';
import { RoleService } from '../../services/role.service';
import { User } from '../../models/user.models';
import { Role } from '../../models/role.models';

@Component({
    selector: 'app-user-list',
    templateUrl: './user-list.html',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink]
})
export class UserListComponent implements OnInit {
    users = signal<User[]>([]);
    roles: Role[] = [];
    searchQuery = signal('');
    selectedRole = signal('');
    selectedStatus = signal('');
    currentPage = signal(0);
    pageSize = signal(10);
    totalPages = signal(0);
    totalElements = signal(0);
    loading = signal(false);
    error = signal('');
    Math = Math;

    filteredUsers = computed(() => this.users());

    // Modals
    showDeleteModal = false;
    showPasswordModal = false;
    userToDelete: User | null = null;
    userForPassword: User | null = null;
    dropdownOpen: string | null = null;

    private userService = inject(UserService);
    private roleService = inject(RoleService);
    private router = inject(Router);
    private cdr = inject(ChangeDetectorRef);

    ngOnInit() {
        this.loadRoles();
        this.loadUsers();
    }

    loadRoles() {
        this.roleService.getAllRoles().subscribe({
            next: (roles) => {
                this.roles = roles;
            },
            error: (err) => {
            }
        });
    }

    loadUsers() {
        this.loading.set(true);
        this.error.set('');

        this.userService.getUsersWithFilters({
            nom: this.searchQuery() || undefined,
            statut: this.selectedStatus() || undefined,
            role: this.selectedRole() || undefined,
            page: this.currentPage(),
            size: this.pageSize()
        }).subscribe({
            next: (response) => {
                this.users.set(response.content);
                this.totalElements.set(response.page.totalElements);
                this.totalPages.set(response.page.totalPages);
                this.loading.set(false);
                this.cdr.detectChanges();
            },
            error: (err) => {
                this.error.set('Impossible de charger les utilisateurs. VÃ©rifiez votre connexion.');
                this.loading.set(false);
                this.cdr.detectChanges();
            }
        });
    }

    applyFilters() {
        this.currentPage.set(0);
        this.loadUsers();
    }

    onSearch() {
        this.applyFilters();
    }

    onFilterChange() {
        this.applyFilters();
    }

    editUser(id: string) {
        this.router.navigate(['/users', id, 'edit']);
        this.dropdownOpen = null;
    }

    viewUser(id: string) {
        this.router.navigate(['/users', id]);
        this.dropdownOpen = null;
    }

    createUser() {
        this.router.navigate(['/users/new']);
    }

    toggleDropdown(userId: string) {
        this.dropdownOpen = this.dropdownOpen === userId ? null : userId;
    }

    // Delete functionality
    openDeleteModal(user: User) {
        this.userToDelete = user;
        this.showDeleteModal = true;
        this.dropdownOpen = null;
    }

    closeDeleteModal() {
        this.showDeleteModal = false;
        this.userToDelete = null;
    }

    confirmDelete() {
        if (!this.userToDelete?.id) return;

        this.loading.set(true);
        this.userService.deleteUser(this.userToDelete.id).subscribe({
            next: () => {
                this.loadUsers();
                this.closeDeleteModal();
            },
            error: (err) => {
                this.error.set('Impossible de supprimer l\'utilisateur.');
                this.loading.set(false);
                this.cdr.detectChanges();
            }
        });
    }

    // Password reset functionality
    openPasswordModal(user: User) {
        this.userForPassword = user;
        this.showPasswordModal = true;
        this.dropdownOpen = null;
    }

    closePasswordModal() {
        this.showPasswordModal = false;
        this.userForPassword = null;
    }

    resetPassword(newPassword: string) {
        if (!this.userForPassword?.id) return;

        this.userService.resetPassword(this.userForPassword.id).subscribe({
            next: () => {
                alert('Mot de passe rÃ©initialisÃ© avec succÃ¨s');
                this.closePasswordModal();
            },
            error: (err) => {
                alert('Erreur lors de la rÃ©initialisation du mot de passe');
            }
        });
    }

    get filteredUsersCount(): number {
        return this.filteredUsers().length;
    }

    resetFilters() {
        this.searchQuery.set('');
        this.selectedRole.set('');
        this.selectedStatus.set('');
        this.currentPage.set(0);
        this.loadUsers();
    }

    nextPage() {
        if (this.currentPage() < this.totalPages() - 1) {
            this.currentPage.update(p => p + 1);
            this.loadUsers();
        }
    }

    previousPage() {
        if (this.currentPage() > 0) {
            this.currentPage.update(p => p - 1);
            this.loadUsers();
        }
    }
}


