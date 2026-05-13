import { Component, inject, ChangeDetectorRef, ViewChild, ElementRef, AfterViewInit, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { LoginResponse } from '../../models/auth.models';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './login.html',
})
export class Login implements AfterViewInit, OnInit {
    @ViewChild('bgVideo') bgVideo!: ElementRef<HTMLVideoElement>;

    loginForm: FormGroup;
    errorMessage: string = '';
    isLoading: boolean = false;

    private authService = inject(AuthService);
    private router = inject(Router);
    private route = inject(ActivatedRoute);
    private fb = inject(FormBuilder);
    private cdr = inject(ChangeDetectorRef);

    constructor() {
        this.loginForm = this.fb.group({
            email: ['', [Validators.required, Validators.email]],
            password: ['', Validators.required]
        });
    }

    ngOnInit() {
        // Si dÃ©jÃ  connectÃ©, rediriger vers le dashboard
        if (this.authService.isLoggedIn()) {
            this.router.navigate(['/']);
        }
    }

    ngAfterViewInit() {
        const video = this.bgVideo?.nativeElement;
        if (video) {
            video.muted = true;
            video.play().catch(() => {});
        }
    }

    onSubmit() {
        if (this.loginForm.valid) {
            this.isLoading = true;
            this.errorMessage = '';

            this.authService.login(this.loginForm.value).subscribe({
                next: (response: LoginResponse) => {
                    this.isLoading = false;
                    
                    // RÃ©cupÃ©rer l'URL de retour ou rediriger vers dashboard
                    const returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/';
                    this.router.navigate([returnUrl]).then(
                        success => console.log('âœ… Navigation admin rÃ©ussie:', success),
                        error => console.error('âŒ Erreur navigation admin:', error)
                    );
                },
                error: (err: any) => {
                    this.isLoading = false;
                    
                    // Extraire le message d'erreur de la rÃ©ponse backend
                    if (err.error?.message) {
                        this.errorMessage = err.error.message;
                    } else if (err.status === 401) {
                        this.errorMessage = 'Email ou mot de passe incorrect.';
                    } else if (err.status === 0) {
                        this.errorMessage = 'Impossible de se connecter au serveur. VÃ©rifiez que le backend est dÃ©marrÃ©.';
                    } else {
                        this.errorMessage = 'Une erreur est survenue lors de la connexion.';
                    }
                    
                    // Forcer la dÃ©tection de changements
                    this.cdr.detectChanges();
                }
            });
        } else {
            this.loginForm.markAllAsTouched();
        }
    }
}

