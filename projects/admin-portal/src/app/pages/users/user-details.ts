import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { UserService } from '../../services/user.service';
import { AuthService } from '../../services/auth.service';
import { User } from '../../models/user.models';
import { NotificationService } from 'ui-kit';

@Component({
    selector: 'app-user-details',
    templateUrl: './user-details.html',
    standalone: true,
    imports: [CommonModule, RouterLink, FormsModule]
})
export class UserDetailsComponent implements OnInit {
    user: User | null = null;
    currentUser: any = null;
    loading = false;
    showDeleteModal = false;
    showPasswordModal = false;
    showStatusModal = false;
    newPassword = '';
    error = '';

    private userService = inject(UserService);
    private authService = inject(AuthService);
    private router = inject(Router);
    private route = inject(ActivatedRoute);
    private cdr = inject(ChangeDetectorRef);
    private notificationService = inject(NotificationService);

    ngOnInit() {
        // Load current user
        this.authService.currentUser$.subscribe(user => {
            this.currentUser = user;
        });

        const userId = this.route.snapshot.paramMap.get('id');
        if (userId) {
            this.loadUser(userId);
        }
    }

    loadUser(id: string) {
        this.loading = true;
        this.error = '';
        
        this.userService.getUserById(id).subscribe({
            next: (user: User) => {
                this.user = user;
                this.loading = false;
                this.cdr.detectChanges();
            },
            error: (err: any) => {
                this.error = err.error?.message || 'Impossible de charger les dÃ©tails de l\'utilisateur.';
                this.loading = false;
                this.cdr.detectChanges();
            }
        });
    }

    editUser() {
        if (this.user?.id) {
            this.router.navigate(['/users', this.user.id, 'edit']);
        }
    }

    openStatusModal() {
        this.showStatusModal = true;
    }

    closeStatusModal() {
        this.showStatusModal = false;
    }

    confirmToggleStatus() {
        if (!this.user?.id) return;

        const newStatus = this.user.statut !== 'ACTIF';
        this.closeStatusModal();

        this.userService.toggleUserStatus(this.user.id, newStatus).subscribe({
            next: (updatedUser) => {
                this.user = updatedUser;
                this.notificationService.success(`Utilisateur ${newStatus ? 'activÃ©' : 'dÃ©sactivÃ©'} avec succÃ¨s`);
            },
            error: (err: any) => {
                this.error = err.error?.message || 'Erreur lors de la modification du statut';
                this.cdr.detectChanges();
            }
        });
    }

    openDeleteModal() {
        this.showDeleteModal = true;
    }

    closeDeleteModal() {
        this.showDeleteModal = false;
    }

    confirmDelete() {
        if (!this.user?.id) return;

        this.userService.deleteUser(this.user.id).subscribe({
            next: () => {
                this.closeDeleteModal();
                this.notificationService.success('Utilisateur supprimÃ© avec succÃ¨s');
                setTimeout(() => {
                    this.router.navigate(['/users']);
                }, 1000);
            },
            error: (err: any) => {
                this.error = err.error?.message || 'Erreur lors de la suppression';
                this.closeDeleteModal();
                this.cdr.detectChanges();
            }
        });
    }

    openPasswordModal() {
        this.showPasswordModal = true;
        this.newPassword = '';
    }

    closePasswordModal() {
        this.showPasswordModal = false;
        this.newPassword = '';
    }

    resetPassword() {
        if (!this.user?.id) return;

        this.userService.resetPassword(this.user.id).subscribe({
            next: () => {
                this.closePasswordModal();
                this.notificationService.success('Mot de passe rÃ©initialisÃ© avec succÃ¨s');
            },
            error: (err: any) => {
                this.error = err.error?.message || 'Erreur lors de la rÃ©initialisation du mot de passe';
                this.cdr.detectChanges();
            }
        });
    }

    goBack() {
        this.router.navigate(['/users']);
    }

    isViewingSelf(): boolean {
        return this.user?.id === this.currentUser?.id;
    }
}

