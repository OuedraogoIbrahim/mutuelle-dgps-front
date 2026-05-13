import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { AuthType } from '../../models/auth.models';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterLink],
    templateUrl: './login.html',
    styleUrl: './login.css'
})
export class Login implements OnInit {
    private fb = inject(FormBuilder);
    private authService = inject(AuthService);
    private router = inject(Router);

    loginForm: FormGroup;
    loading = signal(false);
    error = signal('');
    showPassword = signal(false);
    
    // SÃ©lection du type d'authentification
    selectedAuthType = signal<AuthType | null>(null);

    constructor() {
        this.loginForm = this.fb.group({
            email: ['', [Validators.required, Validators.email]],
            password: ['', Validators.required]
        });
    }

    ngOnInit() {
        // Si dÃ©jÃ  connectÃ©, rediriger vers le dashboard
        if (this.authService.isLoggedIn()) {
            this.router.navigate(['/dashboard']);
        }
    }

    /**
     * SÃ©lectionner le type d'authentification
     */
    selectAuthType(authType: AuthType) {
        this.selectedAuthType.set(authType);
        this.error.set('');
    }

    /**
     * Revenir au choix du type
     */
    goBack() {
        this.selectedAuthType.set(null);
        this.loginForm.reset();
        this.error.set('');
    }

    togglePasswordVisibility() {
        this.showPassword.set(!this.showPassword());
    }

    onSubmit() {
        if (this.loginForm.invalid || !this.selectedAuthType()) {
            this.loginForm.markAllAsTouched();
            return;
        }

        this.loading.set(true);
        this.error.set('');

        const { email, password } = this.loginForm.value;
        const authType = this.selectedAuthType()!;

        this.authService.login({ email, password }, authType).subscribe({
            next: (response) => {
                this.loading.set(false);
                this.router.navigate(['/dashboard']);
            },
            error: (err: any) => {
                this.loading.set(false);
                const errorMessage = err.error?.message || 'Email ou mot de passe incorrect';
                this.error.set(errorMessage);
            }
        });
    }

    get f() {
        return this.loginForm.controls;
    }

    /**
     * Obtenir le label du type d'auth sÃ©lectionnÃ©
     */
    getAuthTypeLabel(authType: AuthType): string {
        const labels: Record<AuthType, string> = {
            'federation': 'FÃ©dÃ©ration',
            'union': 'Union',
            'structure': 'Structure d\'Appui'
        };
        return labels[authType];
    }
}

