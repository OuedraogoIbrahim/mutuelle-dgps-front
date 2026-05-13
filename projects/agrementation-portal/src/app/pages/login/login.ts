import { Component, inject, ChangeDetectorRef, ViewChild, ElementRef, AfterViewInit, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './login.html',
})
export class Login implements AfterViewInit, OnInit {
    @ViewChild('bgVideo') bgVideo!: ElementRef<HTMLVideoElement>;

    private fb = inject(FormBuilder);
    private authService = inject(AuthService);
    private router = inject(Router);
    private route = inject(ActivatedRoute);
    private cdr = inject(ChangeDetectorRef);

    loginForm: FormGroup;
    errorMessage = '';
    isLoading = false;

    constructor() {
        this.loginForm = this.fb.group({
            email: ['', [Validators.required, Validators.email]],
            password: ['', Validators.required]
        });
    }

    ngOnInit() {
        // Si dÃ©jÃ  connectÃ©, rediriger vers le dashboard
        if (this.authService.isLoggedIn()) {
            const user = this.authService.getCurrentUser();
            const role = user?.role?.nom;
            
            if (role === 'UTILISATEUR_COTEMS') {
                this.router.navigate(['/mes-dossiers']);
            } else if (role === 'VALIDATEUR_AGREMENT') {
                this.router.navigate(['/validation-demandes']);
            } else {
                this.router.navigate(['/dashboard']);
            }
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
                next: (response) => {
                    this.isLoading = false;
                    const returnUrl = this.route.snapshot.queryParams['returnUrl'];
                    const user = this.authService.getCurrentUser();
                    const role = user?.role?.nom;
                    
                    let targetUrl = '/dashboard';
                    if (returnUrl) {
                        targetUrl = returnUrl;
                    } else if (role === 'UTILISATEUR_COTEMS') {
                        targetUrl = '/mes-dossiers';
                    } else if (role === 'VALIDATEUR_AGREMENT') {
                        targetUrl = '/validation-demandes';
                    }
                    
                    this.router.navigate([targetUrl]).then(
                        success => console.log('âœ… Navigation rÃ©ussie:', success),
                        error => console.error('âŒ Erreur navigation:', error)
                    );
                },
                error: (err: any) => {
                    this.isLoading = false;
                    if (err.error?.message) {
                        this.errorMessage = err.error.message;
                    } else if (err.status === 401) {
                        this.errorMessage = 'Email ou mot de passe incorrect.';
                    } else if (err.status === 0) {
                        this.errorMessage = 'Impossible de se connecter au serveur. VÃ©rifiez que le backend est dÃ©marrÃ©.';
                    } else {
                        this.errorMessage = 'Une erreur est survenue lors de la connexion.';
                    }
                    this.cdr.detectChanges();
                }
            });
        } else {
            this.loginForm.markAllAsTouched();
        }
    }
}

