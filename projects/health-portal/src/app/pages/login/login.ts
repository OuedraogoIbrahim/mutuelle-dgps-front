import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './login.html',
    styles: []
})
export class Login implements OnInit {
    private fb = inject(FormBuilder);
    // Note: Ensure AuthService is properly provided in app.config.ts or root
    private authService = inject(AuthService);
    private router = inject(Router);

    loginForm: FormGroup;
    loading = signal(false);
    error = signal('');
    showPassword = signal(false);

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

    togglePasswordVisibility() {
        this.showPassword.set(!this.showPassword());
    }

    onSubmit() {
        if (this.loginForm.invalid) {
            this.loginForm.markAllAsTouched();
            return;
        }

        this.loading.set(true);
        this.error.set('');

        const { email, password } = this.loginForm.value;

        this.authService.login({ email, password }).subscribe({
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
}

