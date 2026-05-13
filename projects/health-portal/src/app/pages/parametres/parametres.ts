import { Component, OnInit, inject, signal, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ParametresService } from '../../services/parametres.service';
import { RegionService } from '../../services/region.service';
import { CentreSanteParametres, TypeCentreSante, TYPE_CENTRE_SANTE_LABELS } from '../../models/centre-sante.models';
import { Region } from '../../models/region.models';
import { createIcons, icons } from 'lucide';

@Component({
    selector: 'app-parametres',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './parametres.html'
})
export class ParametresComponent implements OnInit, AfterViewInit {
    private fb = inject(FormBuilder);
    private parametresService = inject(ParametresService);
    private regionService = inject(RegionService);

    parametresForm!: FormGroup;
    loading = signal(true);
    saving = signal(false);
    error = signal('');
    success = signal('');
    validationErrors = signal<Record<string, string>>({});
    centreSante = signal<CentreSanteParametres | null>(null);
    regions = signal<Region[]>([]);

    typesCentreSante = Object.values(TypeCentreSante);
    typeCentreSanteLabels = TYPE_CENTRE_SANTE_LABELS;

    ngOnInit() {
        this.initForm();
        this.loadRegions();
        this.loadParametres();
    }

    ngAfterViewInit() {
        createIcons({ icons });
    }

    private initForm() {
        this.parametresForm = this.fb.group({
            nom: ['', Validators.required],
            code: ['', Validators.required],
            type: ['', Validators.required],
            regionId: [''],
            telephone: [''],
            email: ['', Validators.email],
            longitude: [''],
            latitude: ['']
        });
    }

    loadRegions() {
        this.regionService.getAllRegions().subscribe({
            next: (data) => {
                this.regions.set(data);
            },
            error: (err) => {
            }
        });
    }

    loadParametres() {
        this.loading.set(true);
        this.error.set('');

        this.parametresService.getParametres().subscribe({
            next: (data) => {
                this.centreSante.set(data);
                this.parametresForm.patchValue({
                    nom: data.nom,
                    code: data.code,
                    type: data.type,
                    regionId: data.regionId || '',
                    telephone: data.telephone || '',
                    email: data.email || '',
                    longitude: data.longitude || '',
                    latitude: data.latitude || ''
                });
                this.loading.set(false);
            },
            error: (err) => {
                this.error.set('Erreur lors du chargement des paramÃ¨tres');
                this.loading.set(false);
            }
        });
    }

    onSubmit() {
        if (this.parametresForm.invalid) {
            this.parametresForm.markAllAsTouched();
            return;
        }

        this.saving.set(true);
        this.error.set('');
        this.success.set('');
        this.validationErrors.set({});

        // Ajouter le statut actuel (non modifiable par le centre de santÃ©)
        const formData = {
            ...this.parametresForm.value,
            statut: this.centreSante()?.statut
        };

        this.parametresService.updateParametres(formData).subscribe({
            next: (data) => {
                this.centreSante.set(data);
                this.success.set('ParamÃ¨tres mis Ã  jour avec succÃ¨s');
                this.saving.set(false);
                setTimeout(() => this.success.set(''), 3000);
            },
            error: (err) => {
                
                // Gestion des erreurs de validation (status 400)
                if (err.status === 400 && err.error?.errors) {
                    this.validationErrors.set(err.error.errors);
                    this.error.set(err.error.message || 'Erreur de validation');
                } else {
                    this.error.set('Erreur lors de la mise Ã  jour des paramÃ¨tres');
                }
                
                this.saving.set(false);
            }
        });
    }
}

