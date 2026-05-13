import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { CentreSanteService } from '../../services/centre-sante.service';
import { RegionService } from '../../services/region.service';
import { TypeCentreSante, StatutCentreSante, CreateCentreSanteDto, UpdateCentreSanteDto, TYPE_CENTRE_SANTE_LABELS, STATUT_CENTRE_SANTE_LABELS } from '../../models/centre-sante.models';
import { Region } from '../../models/region.models';
import { NotificationService } from 'ui-kit';

@Component({
    selector: 'app-centre-sante-form',
    templateUrl: './centre-sante-form.html',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule]
})
export class CentreSanteFormComponent implements OnInit {
    centreForm: FormGroup;
    loading = signal(false);
    saving = signal(false);
    error = signal('');
    isEditMode = false;
    centreId: string | null = null;

    regions = signal<Region[]>([]);

    readonly types = Object.values(TypeCentreSante);
    readonly statuts = Object.values(StatutCentreSante);
    readonly typeCentreLabels = TYPE_CENTRE_SANTE_LABELS;
    readonly statutCentreLabels = STATUT_CENTRE_SANTE_LABELS;

    private fb = inject(FormBuilder);
    private centreSanteService = inject(CentreSanteService);
    private regionService = inject(RegionService);
    private router = inject(Router);
    private route = inject(ActivatedRoute);
    private notificationService = inject(NotificationService);

    constructor() {
        this.centreForm = this.fb.group({
            nom: ['', Validators.required],
            code: ['', Validators.required],
            type: ['', Validators.required],
            statut: ['', Validators.required],
            regionId: [''],
            provinceId: [''],
            communeId: [''],
            localiteId: [''],
            longitude: [''],
            latitude: [''],
            telephone: [''],
            email: ['', Validators.email]
        });
    }

    ngOnInit() {
        this.centreId = this.route.snapshot.paramMap.get('id');
        if (this.centreId) {
            this.isEditMode = true;
            this.loadCentre(this.centreId);
        }
        this.loadRegions();
    }

    loadRegions() {
        this.regionService.getAllRegions().subscribe({
            next: (regions: Region[]) => {
                this.regions.set(regions);
            },
            error: (err: any) => console.error('Erreur chargement rÃ©gions:', err)
        });
    }

    loadCentre(id: string) {
        this.loading.set(true);
        this.centreSanteService.getCentreSanteById(id).subscribe({
            next: (centre) => {
                this.centreForm.patchValue({
                    nom: centre.nom,
                    code: centre.code,
                    type: centre.type,
                    statut: centre.statut,
                    regionId: centre.regionId || '',
                    provinceId: centre.provinceId || '',
                    telephone: centre.telephone || '',
                    email: centre.email || ''
                });

                this.loading.set(false);
            },
            error: (err: any) => {
                this.error.set(err.error?.message || 'Impossible de charger le centre');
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

        const formValue = this.centreForm.value;
        const data = {
            nom: formValue.nom,
            code: formValue.code,
            type: formValue.type,
            statut: formValue.statut,
            regionId: formValue.regionId || undefined,
            provinceId: formValue.provinceId || undefined,
            communeId: formValue.communeId || undefined,
            localiteId: formValue.localiteId || undefined,
            longitude: formValue.longitude ? parseFloat(formValue.longitude) : undefined,
            latitude: formValue.latitude ? parseFloat(formValue.latitude) : undefined,
            telephone: formValue.telephone || undefined,
            email: formValue.email || undefined
        };

        const request$ = this.isEditMode && this.centreId
            ? this.centreSanteService.updateCentreSante(this.centreId, data as UpdateCentreSanteDto)
            : this.centreSanteService.createCentreSante(data as CreateCentreSanteDto);

        request$.subscribe({
            next: () => {
                this.saving.set(false);
                const message = this.isEditMode ? 'Centre modifiÃ© avec succÃ¨s' : 'Centre crÃ©Ã© avec succÃ¨s';
                this.notificationService.success(message);
                setTimeout(() => {
                    this.router.navigate(['/centres-sante']);
                }, 1000);
            },
            error: (err: any) => {
                const errorMsg = err.error?.message || 'Erreur lors de l\'enregistrement';
                this.error.set(errorMsg);
                this.notificationService.error(errorMsg);
                this.saving.set(false);
            }
        });
    }

    cancel() {
        this.router.navigate(['/centres-sante']);
    }

    get f() {
        return this.centreForm.controls;
    }
}

