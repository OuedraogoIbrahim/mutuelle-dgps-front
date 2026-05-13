import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { NotificationService } from 'ui-kit';
import { ParrainAPIService, Parrain as ParrainAPI, CreateParrainRequest, UpdateParrainRequest } from '@mutuelle/core';

@Component({
    selector: 'app-parrain-form',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterLink],
    templateUrl: './parrain-form.html'
})
export class ParrainForm implements OnInit {
    private fb = inject(FormBuilder);
    private router = inject(Router);
    private route = inject(ActivatedRoute);
    private parrainService = inject(ParrainAPIService);
    private notificationService = inject(NotificationService);

    parrainForm: FormGroup;
    isEditMode = signal(false);
    loading = signal(false);
    parrainId: string | null = null;

    constructor() {
        this.parrainForm = this.fb.group({
            matricule: [{ value: '', disabled: true }],
            nom: ['', [Validators.required, Validators.maxLength(100)]],
            telephone: ['', [Validators.required, Validators.maxLength(20)]],
            email: ['', [Validators.email, Validators.maxLength(100)]],
            adresse: ['', [Validators.required, Validators.maxLength(200)]]
        });
    }

    ngOnInit() {
        this.parrainId = this.route.snapshot.paramMap.get('id');
        if (this.parrainId && this.parrainId !== 'new') {
            this.isEditMode.set(true);
            this.loadParrain(this.parrainId);
        } else {
            this.isEditMode.set(false);
        }
    }

    loadParrain(id: string) {
        this.loading.set(true);
        this.parrainService.getParrainById(id).subscribe({
            next: (parrain: ParrainAPI) => {
                this.updateForm(parrain);
                this.loading.set(false);
            },
            error: (err: any) => {
                this.notificationService.error('Erreur lors du chargement du parrain');
                this.router.navigate(['/parrains']);
                this.loading.set(false);
            }
        });
    }

    updateForm(parrain: ParrainAPI) {
        this.parrainForm.patchValue({
            matricule: parrain.matricule,
            nom: parrain.nom,
            telephone: parrain.telephone,
            email: parrain.email || '',
            adresse: parrain.adresse
        });
    }

    onSubmit() {
        if (this.parrainForm.invalid) {
            this.parrainForm.markAllAsTouched();
            return;
        }

        this.loading.set(true);
        const formValue = this.parrainForm.getRawValue();

        if (this.isEditMode() && this.parrainId) {
            const payload: UpdateParrainRequest = {
                nom: formValue.nom,
                telephone: formValue.telephone,
                email: formValue.email || undefined,
                adresse: formValue.adresse
            };

            this.parrainService.updateParrain(this.parrainId, payload).subscribe({
                next: (updatedParrain: ParrainAPI) => {
                    this.notificationService.success(`Parrain ${payload.nom} mis à jour`);
                    this.loading.set(false);
                    this.router.navigate(['/parrains']);
                },
                error: (err: any) => {
                    const errorMessage = err.error?.message || 'Erreur lors de la mise à jour';
                    this.notificationService.error(errorMessage);
                    this.loading.set(false);
                }
            });
        } else {
            const payload: CreateParrainRequest = {
                nom: formValue.nom,
                telephone: formValue.telephone,
                email: formValue.email || undefined,
                adresse: formValue.adresse
            };

            this.parrainService.createParrain(payload).subscribe({
                next: (newParrain: ParrainAPI) => {
                    this.notificationService.success(`Parrain ${payload.nom} créé avec succès`);
                    this.loading.set(false);
                    this.router.navigate(['/parrains']);
                },
                error: (err: any) => {
                    const errorMessage = err.error?.message || 'Erreur lors de la création';
                    this.notificationService.error(errorMessage);
                    this.loading.set(false);
                }
            });
        }
    }
}
