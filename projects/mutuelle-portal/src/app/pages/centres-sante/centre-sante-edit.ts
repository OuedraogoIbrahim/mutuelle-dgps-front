import { Component, OnInit, inject, signal, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { CentreSanteService, UpdateCentreSanteDto, CentreSanteMutuelle, TypeCentreSante, TYPE_CENTRE_SANTE_LABELS } from '../../services/centre-sante.service';
import { NotificationService } from 'ui-kit';
import { createIcons, icons } from 'lucide';

@Component({
    selector: 'app-centre-sante-edit',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './centre-sante-edit.html'
})
export class CentreSanteEditComponent implements OnInit, AfterViewInit {
    private fb = inject(FormBuilder);
    private centreSanteService = inject(CentreSanteService);
    private router = inject(Router);
    private route = inject(ActivatedRoute);
    private notificationService = inject(NotificationService);

    centreForm!: FormGroup;
    loading = signal(true);
    saving = signal(false);
    error = signal('');
    validationErrors = signal<Record<string, string>>({});
    centre = signal<CentreSanteMutuelle | null>(null);

    typesCentreSante = Object.values(TypeCentreSante);
    typeCentreSanteLabels = TYPE_CENTRE_SANTE_LABELS;

    centreId: string = '';

    ngOnInit() {
        this.centreId = this.route.snapshot.params['id'];
        this.initForm();
        this.loadCentre();
    }

    ngAfterViewInit() {
        createIcons({ icons });
    }

    private initForm() {
        this.centreForm = this.fb.group({
            nom: ['', Validators.required],
            code: ['', Validators.required],
            type: ['', Validators.required],
            telephone: ['']  // Non requis
        });
    }

    loadCentre() {
        this.loading.set(true);
        this.error.set('');

        this.centreSanteService.getCentreSanteById(this.centreId).subscribe({
            next: (data) => {
                this.centre.set(data);
                this.centreForm.patchValue({
                    nom: data.nom,
                    code: data.code,
                    type: data.type,
                    telephone: data.telephone || ''
                });
                this.loading.set(false);
                setTimeout(() => createIcons({ icons }), 0);
            },
            error: (err) => {
                this.error.set('Erreur lors du chargement du centre de santé');
                this.loading.set(false);
            }
        });
    }

    onSubmit() {
        if (this.centreForm.invalid) {
            this.centreForm.markAllAsTouched();
            return;
        }

        this.saving.set(true);
        this.error.set('');
        this.validationErrors.set({});

        const formData: UpdateCentreSanteDto = this.centreForm.value;

        this.centreSanteService.updateCentreSante(this.centreId, formData).subscribe({
            next: (data) => {
                this.notificationService.success('Centre de santé modifié avec succès');
                this.router.navigate(['/centres-sante']);
            },
            error: (err) => {
                if (err.status === 400 && err.error?.errors) {
                    this.validationErrors.set(err.error.errors);
                    this.error.set(err.error.message || 'Erreur de validation');
                } else if (err.status === 409) {
                    this.error.set('Un centre avec ce code existe déjà');
                } else {
                    this.error.set('Erreur lors de la modification du centre de santé');
                }
                
                this.saving.set(false);
            }
        });
    }

    cancel() {
        this.router.navigate(['/centres-sante']);
    }
}
