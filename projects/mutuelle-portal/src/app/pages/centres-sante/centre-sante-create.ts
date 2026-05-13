import { Component, OnInit, inject, signal, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CentreSanteService, CreateCentreSanteDto, TypeCentreSante, TYPE_CENTRE_SANTE_LABELS } from '../../services/centre-sante.service';
import { NotificationService } from 'ui-kit';
import { createIcons, icons } from 'lucide';

@Component({
    selector: 'app-centre-sante-create',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './centre-sante-create.html'
})
export class CentreSanteCreateComponent implements OnInit, AfterViewInit {
    private fb = inject(FormBuilder);
    private centreSanteService = inject(CentreSanteService);
    private router = inject(Router);
    private notificationService = inject(NotificationService);

    centreForm!: FormGroup;
    saving = signal(false);
    error = signal('');
    validationErrors = signal<Record<string, string>>({});

    typesCentreSante = Object.values(TypeCentreSante);
    typeCentreSanteLabels = TYPE_CENTRE_SANTE_LABELS;

    ngOnInit() {
        this.initForm();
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

    onSubmit() {
        if (this.centreForm.invalid) {
            this.centreForm.markAllAsTouched();
            return;
        }

        this.saving.set(true);
        this.error.set('');
        this.validationErrors.set({});

        const formData: CreateCentreSanteDto = this.centreForm.value;

        this.centreSanteService.createCentreSante(formData).subscribe({
            next: (data) => {
                this.notificationService.success('Centre de santé ajouté avec succès');
                this.router.navigate(['/centres-sante']);
            },
            error: (err) => {
                
                if (err.status === 400 && err.error?.errors) {
                    this.validationErrors.set(err.error.errors);
                    this.error.set(err.error.message || 'Erreur de validation');
                } else if (err.status === 409) {
                    this.error.set('Un centre avec ce code existe déjà');
                } else {
                    this.error.set('Erreur lors de la création du centre de santé');
                }
                
                this.saving.set(false);
            }
        });
    }

    cancel() {
        this.router.navigate(['/centres-sante']);
    }
}
