import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NotificationService } from 'ui-kit';
import { ProfileService, ProfileResponse } from '@mutuelle/core';

@Component({
    selector: 'app-profile',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './profile.html',
    styleUrl: './profile.css'
})
export class ProfileComponent implements OnInit {
    private fb = inject(FormBuilder);
    private profileService = inject(ProfileService);
    private notificationService = inject(NotificationService);
    private cdr = inject(ChangeDetectorRef);

    activeTab: 'info' | 'password' = 'info';
    currentUser: ProfileResponse | null = null;
    loading = false;
    saving = false;

    profileForm: FormGroup;
    passwordForm: FormGroup;

    constructor() {
        this.profileForm = this.fb.group({
            prenom: ['', Validators.required],
            nom: ['', Validators.required],
            email: ['', [Validators.required, Validators.email]],
            telephone: ['']
        });

        this.passwordForm = this.fb.group({
            oldPassword: ['', Validators.required],
            newPassword: ['', [Validators.required, Validators.minLength(8)]],
            confirmPassword: ['', Validators.required]
        }, { validators: this.passwordMatchValidator });
    }

    ngOnInit() {
        this.loadProfile();
    }

    loadProfile() {
        this.loading = true;
        this.cdr.detectChanges();
        this.profileService.getProfile().subscribe({
            next: (response) => {
                console.log('ðŸ“Š Response structure:', {
                    success: response.success,
                    hasData: !!response.data,
                    dataKeys: response.data ? Object.keys(response.data) : 'no data',
                    fullResponse: response
                });
                
                if (response.success && response.data) {
                    this.currentUser = response.data;
                    this.profileForm.patchValue({
                        prenom: response.data.prenom,
                        nom: response.data.nom,
                        email: response.data.email,
                        telephone: response.data.telephone
                    });
                } else {
                    this.notificationService.error('Impossible de charger les donnÃ©es du profil');
                }
                this.loading = false;
                this.cdr.detectChanges();
            },
            error: (err) => {
                let errorMessage = 'Erreur lors du chargement du profil';
                
                if (err.name === 'TimeoutError') {
                    errorMessage = 'Le serveur met trop de temps Ã  rÃ©pondre. Veuillez rÃ©essayer.';
                } else if (err.status === 0) {
                    errorMessage = 'Impossible de contacter le serveur. VÃ©rifiez votre connexion.';
                } else if (err.status === 401) {
                    errorMessage = 'Session expirÃ©e. Veuillez vous reconnecter.';
                } else if (err.error?.message) {
                    errorMessage = err.error.message;
                }
                
                this.notificationService.error(errorMessage);
                this.loading = false;
                this.cdr.detectChanges();
            }
        });
    }

    passwordMatchValidator(group: FormGroup) {
        const newPassword = group.get('newPassword')?.value;
        const confirmPassword = group.get('confirmPassword')?.value;
        return newPassword === confirmPassword ? null : { passwordMismatch: true };
    }

    switchTab(tab: 'info' | 'password') {
        this.activeTab = tab;
    }

    updateProfile() {
        if (this.profileForm.invalid) {
            this.profileForm.markAllAsTouched();
            return;
        }

        this.saving = true;
        this.cdr.detectChanges();
        const formValue = this.profileForm.value;

        this.profileService.updateProfile(formValue).subscribe({
            next: (response) => {
                if (response.success) {
                    this.notificationService.success('Profil mis Ã  jour avec succÃ¨s');
                    if (response.data) {
                        this.currentUser = response.data;
                    }
                }
                this.saving = false;
                this.cdr.detectChanges();
            },
            error: (err: any) => {
                const errorMsg = err.error?.message || 'Erreur lors de la mise Ã  jour du profil';
                this.notificationService.error(errorMsg);
                this.saving = false;
                this.cdr.detectChanges();
            }
        });
    }

    updatePassword() {
        if (this.passwordForm.invalid) {
            this.passwordForm.markAllAsTouched();
            return;
        }

        this.saving = true;
        this.cdr.detectChanges();
        const { oldPassword, newPassword, confirmPassword } = this.passwordForm.value;

        this.profileService.changePassword({
            oldPassword,
            newPassword,
            confirmPassword
        }).subscribe({
            next: (response) => {
                if (response.success) {
                    this.notificationService.success(response.message || 'Mot de passe modifiÃ© avec succÃ¨s');
                    this.passwordForm.reset();
                }
                this.saving = false;
                this.cdr.detectChanges();
            },
            error: (err: any) => {
                const errorMsg = err.error?.message || 'Erreur lors du changement de mot de passe';
                this.notificationService.error(errorMsg);
                this.saving = false;
                this.cdr.detectChanges();
            }
        });
    }

    get pf() {
        return this.profileForm.controls;
    }

    get pwf() {
        return this.passwordForm.controls;
    }
}

