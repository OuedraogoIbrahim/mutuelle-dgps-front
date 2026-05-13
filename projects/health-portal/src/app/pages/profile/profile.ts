import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ProfileService, UserProfile } from '../../services/profile.service';
import { NotificationService } from 'ui-kit';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './profile.html',
  styleUrls: ['./profile.scss']
})
export class ProfileComponent implements OnInit {
  activeTab: 'profile' | 'password' = 'profile';
  isLoading = false;
  isSaving = false;
  successMessage: string | null = null;
  errorMessage: string | null = null;

  profileForm!: FormGroup;
  passwordForm!: FormGroup;
  userProfile: UserProfile | null = null;

  private fb = new FormBuilder();
  private profileService = inject(ProfileService);
  private notificationService = inject(NotificationService);
  private router = inject(Router);

  constructor() {
    this.initForms();
  }

  ngOnInit(): void {
    this.loadProfile();
  }

  private initForms(): void {
    // Formulaire de profil
    this.profileForm = this.fb.group({
      nom: ['', [Validators.required, Validators.minLength(2)]],
      prenom: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      telephone: ['', [Validators.required, Validators.pattern(/^[0-9\s\-\+()]+$/)]]
    });

    // Formulaire de changement de mot de passe
    this.passwordForm = this.fb.group({
      oldPassword: ['', [Validators.required, Validators.minLength(8)]],
      newPassword: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', [Validators.required, Validators.minLength(8)]]
    }, {
      validators: this.passwordMatchValidator
    });
  }

  /**
   * Validateur personnalisÃ© pour vÃ©rifier que les mots de passe correspondent
   */
  private passwordMatchValidator(group: FormGroup): { [key: string]: any } | null {
    const newPassword = group.get('newPassword');
    const confirmPassword = group.get('confirmPassword');

    if (newPassword && confirmPassword) {
      return newPassword.value === confirmPassword.value ? null : { passwordMismatch: true };
    }
    return null;
  }

  /**
   * Charge le profil de l'utilisateur
   */
  private loadProfile(): void {
    this.isLoading = true;
    const url = `${environment.apiUrl}/profile`;

    this.profileService.getProfile().subscribe({
      next: (profile: UserProfile) => {

        this.userProfile = profile;
        this.profileForm.patchValue({
          nom: profile.nom,
          prenom: profile.prenom,
          email: profile.email,
          telephone: profile.telephone
        });
        this.isLoading = false;
      },
      error: (error: any) => {

        const errorMessage = error?.error?.message || error?.message || 'Erreur lors du chargement du profil';
        this.notificationService.error(errorMessage);
        this.isLoading = false;
      }
    });
  }

  /**
   * Sauvegarde les modifications du profil
   */
  saveProfile(): void {
    if (this.profileForm.invalid) {
      this.notificationService.warning('Veuillez remplir tous les champs correctement');
      return;
    }

    this.isSaving = true;
    this.profileService.updateProfile(this.profileForm.value).subscribe({
      next: (profile: UserProfile) => {
        this.userProfile = profile;
        this.successMessage = 'Profil mis Ã  jour avec succÃ¨s';
        this.errorMessage = null;
        this.isSaving = false;
        this.hideMessageAfter(3000);
      },
      error: (error: any) => {
        let errorMessage = 'Erreur lors de la mise Ã  jour du profil';
        if (error.status === 409) {
          errorMessage = 'Cet email est dÃ©jÃ  utilisÃ©';
        }
        this.errorMessage = errorMessage;
        this.successMessage = null;
        this.isSaving = false;
        this.hideMessageAfter(4000);
      }
    });
  }

  /**
   * Change le mot de passe de l'utilisateur
   */
  changePassword(): void {
    if (this.passwordForm.invalid) {
      if (this.passwordForm.hasError('passwordMismatch')) {
        this.notificationService.warning('Les mots de passe ne correspondent pas');
      } else {
        this.notificationService.warning('Veuillez remplir tous les champs correctement');
      }
      return;
    }

    const { oldPassword, newPassword, confirmPassword } = this.passwordForm.value;
    this.isSaving = true;

    this.profileService.changePassword({ oldPassword, newPassword, confirmPassword }).subscribe({
      next: () => {
        this.successMessage = 'Mot de passe modifiÃ© avec succÃ¨s';
        this.errorMessage = null;
        this.passwordForm.reset();
        this.isSaving = false;
        this.hideMessageAfter(3000);
      },
      error: (error: any) => {

        let errorMessage = 'Erreur lors du changement de mot de passe';

        // VÃ©rifier si c'est une erreur de validation du backend
        if (error.error?.errors && typeof error.error.errors === 'object') {
          const fieldErrors = error.error.errors;
          const errorMessages = Object.values(fieldErrors).filter(msg => typeof msg === 'string');
          if (errorMessages.length > 0) {
            errorMessage = errorMessages.join(', ');
          }
        }
        // VÃ©rifier si c'est une erreur de message gÃ©nÃ©rique
        else if (error.error?.message) {
          errorMessage = error.error.message;
        }
        // Erreur d'authentification
        else if (error.status === 401) {
          errorMessage = 'L\'ancien mot de passe est incorrect';
        }

        this.errorMessage = errorMessage;
        this.successMessage = null;
        this.isSaving = false;
        this.hideMessageAfter(4000);
      }
    });
  }

  /**
   * Change l'onglet actif
   */
  switchTab(tab: 'profile' | 'password'): void {
    this.activeTab = tab;
  }

  /**
   * VÃ©rifie si un champ du formulaire est invalide et touchÃ©
   */
  isFieldInvalid(form: FormGroup, fieldName: string): boolean {
    const field = form.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  /**
   * Obtient le message d'erreur pour un champ
   */
  getErrorMessage(form: FormGroup, fieldName: string): string {
    const field = form.get(fieldName);
    if (!field || !field.errors) return '';

    if (field.hasError('required')) {
      return 'Ce champ est requis';
    }
    if (field.hasError('minlength')) {
      const minLength = field.errors['minlength'].requiredLength;
      return `Minimum ${minLength} caractÃ¨res requis`;
    }
    if (field.hasError('email')) {
      return 'Email invalide';
    }
    if (field.hasError('pattern')) {
      return 'Format invalide';
    }
    return 'Valeur invalide';
  }

  /**
   * Retour Ã  la page prÃ©cÃ©dente
   */
  goBack(): void {
    this.router.navigate(['/dashboard']);
  }

  /**
   * Cache les messages de succÃ¨s/erreur aprÃ¨s un dÃ©lai
   */
  private hideMessageAfter(delayMs: number): void {
    setTimeout(() => {
      this.successMessage = null;
      this.errorMessage = null;
    }, delayMs);
  }
}

