import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ServiceStandardService } from '../../services/service-standard.service';
// import { CategorieServiceService } from '../../services/categorie-service.service';
import { StatutService } from '../../models/service-standard.model';
// import { CategorieService } from '../../models/categorie-service.models';

@Component({
    selector: 'app-service-standard-form',
    templateUrl: './service-standard-form.html',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule]
})
export class ServiceStandardFormComponent implements OnInit {
    form!: FormGroup;
    loading = signal(false);
    saving = signal(false);
    error = signal('');
    isEditMode = signal(false);
    serviceId = signal<string | null>(null);
    serviceCode = signal<string>(''); // Pour afficher le code en lecture seule

    // typesServices = signal<CategorieService[]>([]);
    // loadingTypes = signal(false);

    statutOptions: { value: StatutService; label: string }[] = [
        { value: 'ACTIVE', label: 'Actif' },
        { value: 'INACTIVE', label: 'Inactif' }
    ];

    private fb = inject(FormBuilder);
    private serviceStandardService = inject(ServiceStandardService);
    // private categorieServiceService = inject(CategorieServiceService);
    private route = inject(ActivatedRoute);
    private router = inject(Router);

    ngOnInit() {
        this.initForm();
        // this.loadTypesServices();

        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.isEditMode.set(true);
            this.serviceId.set(id);
            this.loadService(id);
        }
    }

    initForm() {
        this.form = this.fb.group({
            // code: ['', [Validators.required, Validators.maxLength(50)]], // GÃ©nÃ©rÃ© automatiquement
            libelle: ['', [Validators.required, Validators.maxLength(200)]],
            description: [''],
            // typeServiceId: ['', Validators.required], // CommentÃ© temporairement - optionnel
            statut: ['ACTIVE', Validators.required]
        });
    }

    // loadTypesServices() {
    //     this.loadingTypes.set(true);
    //     this.categorieServiceService.getCategoriesServices().subscribe({
    //         next: (response) => {
    //             this.typesServices.set(response || []);
    //             this.loadingTypes.set(false);
    //         },
    //         error: (err) => {
    //             console.error('Erreur chargement types services:', err);
    //             this.loadingTypes.set(false);
    //         }
    //     });
    // }

    loadService(id: string) {
        this.loading.set(true);
        this.serviceStandardService.getServiceStandard(id).subscribe({
            next: (service) => {
                this.serviceCode.set(service.code); // Stocker le code pour affichage
                this.form.patchValue({
                    // code: service.code, // GÃ©nÃ©rÃ© automatiquement, non modifiable
                    libelle: service.libelle,
                    description: service.description || '',
                    // typeServiceId: service.typeServiceId, // CommentÃ© temporairement
                    statut: service.statut
                });
                this.loading.set(false);
            },
            error: (err) => {
                this.error.set('Erreur lors du chargement du service');
                this.loading.set(false);
            }
        });
    }

    onSubmit() {
        if (this.form.invalid) {
            Object.keys(this.form.controls).forEach(key => {
                this.form.get(key)?.markAsTouched();
            });
            return;
        }

        this.saving.set(true);
        this.error.set('');

        const formValue = this.form.value;

        const request$ = this.isEditMode()
            ? this.serviceStandardService.updateServiceStandard(this.serviceId()!, formValue)
            : this.serviceStandardService.createServiceStandard(formValue);

        request$.subscribe({
            next: () => {
                this.saving.set(false);
                this.router.navigate(['/services-standards']);
            },
            error: (err) => {
                this.error.set(err.error?.message || 'Erreur lors de l\'enregistrement');
                this.saving.set(false);
            }
        });
    }

    cancel() {
        this.router.navigate(['/services-standards']);
    }

    isFieldInvalid(fieldName: string): boolean {
        const field = this.form.get(fieldName);
        return !!(field && field.invalid && field.touched);
    }

    getFieldError(fieldName: string): string {
        const field = this.form.get(fieldName);
        if (field?.errors) {
            if (field.errors['required']) return 'Ce champ est obligatoire';
            if (field.errors['maxLength']) return `Maximum ${field.errors['maxLength'].requiredLength} caractÃ¨res`;
        }
        return '';
    }
}

