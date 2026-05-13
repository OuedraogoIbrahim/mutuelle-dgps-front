import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, FormArray, FormControl } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { NotificationService } from 'ui-kit';
import { AuthService, MutuelleService, Mutuelle, UnionService, Union } from '@mutuelle/core';

@Component({
    selector: 'app-settings',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './settings.html'
})
export class Settings implements OnInit {
    private fb = inject(FormBuilder);
    private authService = inject(AuthService);
    private mutuelleService = inject(MutuelleService);
    private unionService = inject(UnionService);
    private notificationService = inject(NotificationService);

    settingsForm: FormGroup;
    loading = signal(false);
    mutuelleId: string | null = null;
    currentMutuelle: Mutuelle | null = null;
    currentUnion: Union | null = null;

    typeAdhesionOptions = [
        { label: 'Individuel', value: 'INDIVIDUEL' },
        { label: 'Famille', value: 'FAMILLE' },
        { label: 'Groupe', value: 'GROUPE' }
    ];

    constructor() {
        this.settingsForm = this.fb.group({
            matriculeNationale: [{ value: '', disabled: true }],
            nom: ['', Validators.required],
            sigle: ['', Validators.required],
            email: ['', [Validators.required, Validators.email]],
            adresse: ['', Validators.required],
            montantCotisation: [0],
            montantSupplementaire: [0],
            typesOfferts: this.fb.array([])
        });
    }

    ngOnInit() {
        this.authService.currentUser$.subscribe(user => {
            if (user?.mutuelleId) {
                this.mutuelleId = user.mutuelleId;
                this.loadMutuelle();
            }
        });
    }

    loadMutuelle() {
        if (!this.mutuelleId) return;

        this.loading.set(true);
        this.mutuelleService.getById(this.mutuelleId).subscribe({
            next: (mutuelle: Mutuelle | undefined) => {
                if (!mutuelle) {
                    this.notificationService.error('Mutuelle introuvable');
                    this.loading.set(false);
                    return;
                }
                this.currentMutuelle = mutuelle;
                this.updateForm(mutuelle);
                this.loadUnion(mutuelle.unionId);
            },
            error: (err: any) => {
                this.notificationService.error('Erreur de chargement des param├¿tres');
                this.loading.set(false);
            }
        });
    }

    loadUnion(unionId: any) {
        if (!unionId) {
            this.loading.set(false);
            return;
        }
        // Handle if unionId is string or object, though entity says UUID (string)
        const id = typeof unionId === 'string' ? unionId : unionId.id;

        if (!id) {
            this.loading.set(false);
            return;
        }

        this.unionService.getById(id).subscribe({
            next: (union: Union | undefined) => {
                if (union) {
                    this.currentUnion = union;
                }
                this.loading.set(false);
            },
            error: (err: any) => {
                // Don't block UI if union fails to load
                this.loading.set(false);
            }
        });
    }

    updateForm(mutuelle: Mutuelle) {
        this.settingsForm.patchValue({
            nom: mutuelle.nom,
            sigle: mutuelle.sigle,
            email: mutuelle.email,
            adresse: mutuelle.adresse
        });

        // Note: typesOfferts, montantCotisation, montantSupplementaire, matriculeNationale ne sont pas dans le mod├¿le actuel
        // Ces champs seront vides jusqu'├á ce que le mod├¿le soit mis ├á jour
    }

    onTypeChange(event: any, value: string) {
        const typesFormArray = this.settingsForm.get('typesOfferts') as FormArray;
        if (event.target.checked) {
            typesFormArray.push(new FormControl(value));
        } else {
            const index = typesFormArray.controls.findIndex(x => x.value === value);
            if (index !== -1) {
                typesFormArray.removeAt(index);
            }
        }
    }

    isTypeSelected(value: string): boolean {
        const typesFormArray = this.settingsForm.get('typesOfferts') as FormArray;
        return typesFormArray.controls.some(x => x.value === value);
    }

    onSubmit() {
        if (this.settingsForm.invalid) {
            this.settingsForm.markAllAsTouched();
            return;
        }

        if (!this.mutuelleId || !this.currentMutuelle) return;

        this.loading.set(true);
        const formValue = this.settingsForm.getRawValue();

        const updateRequest = {
            unionId: this.currentMutuelle.unionId,
            code: this.currentMutuelle.code,
            nom: formValue.nom,
            sigle: formValue.sigle,
            typeMutuelle: this.currentMutuelle.typeMutuelle,
            email: formValue.email,
            adresse: formValue.adresse,
            statut: this.currentMutuelle.statut,
            dateCreation: this.currentMutuelle.dateCreation
        };

        this.mutuelleService.update(this.mutuelleId, updateRequest).subscribe({
            next: (updated: Mutuelle | undefined) => {
                if (!updated) {
                    this.notificationService.error('Erreur lors de la mise ├á jour');
                    this.loading.set(false);
                    return;
                }
                this.notificationService.success('Param├¿tres mis ├á jour avec succ├¿s');
                this.currentMutuelle = updated;
                this.updateForm(updated);
                this.loading.set(false);
            },
            error: (err: any) => {
                this.notificationService.error('Erreur lors de la mise ├á jour');
                this.loading.set(false);
            }
        });
    }
}
