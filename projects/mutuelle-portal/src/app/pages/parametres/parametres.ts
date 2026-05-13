import { Component, signal, inject, OnInit, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ParametreMutuelleService, ParametreMutuelle, UpdateParametreMutuelleRequest, ReferentielPublicService, Region, Province, Commune } from '@mutuelle/core';
import { NotificationService } from 'ui-kit';
import { createIcons, Save, MapPin, Building2, Mail, Phone } from 'lucide';

@Component({
    selector: 'app-parametres',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './parametres.html'
})
export class Parametres implements OnInit, AfterViewInit {
            ngAfterViewInit(): void {
                // Méthode requise par l'interface AfterViewInit
            }
        allProvinces: Province[] = [];
        allCommunes: Commune[] = [];
    private fb = inject(FormBuilder);
    private readonly parametreService = inject(ParametreMutuelleService);
    private readonly referentielService = inject(ReferentielPublicService);
    private readonly notificationService = inject(NotificationService);

    parametres = signal<ParametreMutuelle | null>(null);
    regions = signal<Region[]>([]);
    provinces = signal<Province[]>([]);
    communes = signal<Commune[]>([]);
    
    isLoading = signal(false);
    isSaving = signal(false);
    isLoadingRegions = signal(false);
    isLoadingProvinces = signal(false);
    isLoadingCommunes = signal(false);

    form: FormGroup = this.fb.group({
        nom: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(200)]],
        abbreviation: [''],
        adresse: ['', [Validators.required, Validators.maxLength(500)]],
        telephone: [''],
        email: ['', [Validators.email]],
        siteWeb: [''],
        type: ['COMMUNAUTAIRE', Validators.required],
        dureeObservationMois: [null, [Validators.min(1)]],
        montantCotisation: [null, [Validators.min(0)]],
        alerteDureePenaliteJours: [null, [Validators.min(1)]],
        regionId: ['', Validators.required],
        provinceId: ['', Validators.required],
        communeId: ['', Validators.required],
        unionId: ['']
    });

    ngOnInit() {
        this.loadParametres();
        this.loadRegions();
        this.referentielService.getAllProvinces().subscribe({
            next: (response) => {
                this.provinces.set(response.data || []);
                this.allProvinces = response.data || [];
            },
            error: (err) => {
                this.provinces.set([]);
            }
        });
        this.referentielService.getAllCommunes().subscribe({
            next: (response) => {
                this.communes.set(response.data || []);
                this.allCommunes = response.data || [];
            },
            error: (err) => {
                this.communes.set([]);
            }
        });
        this.setupCascadingFilters();
    }

    private setupCascadingFilters() {
        this.form.get('regionId')?.valueChanges.subscribe(regionId => {
            this.form.patchValue({ provinceId: '', communeId: '' });
            if (regionId) {
                const filteredProvinces = this.allProvinces.filter((p: Province) => p.region && p.region.id === regionId);
                this.provinces.set(filteredProvinces);
                this.communes.set([]);
            } else {
                this.provinces.set(this.allProvinces);
                this.communes.set([]);
            }
        });
        this.form.get('provinceId')?.valueChanges.subscribe(provinceId => {
            this.form.patchValue({ communeId: '' });
            if (provinceId) {
                const filteredCommunes = this.allCommunes.filter((c: Commune) => c.province && c.province.id === provinceId);
                this.communes.set(filteredCommunes);
            } else {
                this.communes.set(this.allCommunes);
            }
        });
    }

    loadParametres() {
        this.isLoading.set(true);
        this.parametreService.getParametres()
            .subscribe({
                next: (data: ParametreMutuelle) => {
                    this.parametres.set(data);
                    this.form.patchValue({
                        nom: data.nom,
                        abbreviation: data.abbreviation || '',
                        adresse: data.adresse,
                        telephone: data.telephone || '',
                        email: data.email || '',
                        siteWeb: (data as any).siteWeb || '',
                        type: data.type,
                        dureeObservationMois: data.dureeObservationMois,
                        montantCotisation: (data as any).montantCotisation,
                        alerteDureePenaliteJours: (data as any).alerteDureePenaliteJours,
                        regionId: data.regionId,
                        provinceId: data.provinceId,
                        communeId: data.communeId,
                        unionId: data.unionId || ''
                    });
                    
                    // Filtrage et sélection initial
                    if (data.regionId) {
                        const filteredProvinces = this.allProvinces.filter((p: Province) => p.region && p.region.id === data.regionId);
                        this.provinces.set(filteredProvinces);
                    }
                    if (data.provinceId) {
                        const filteredCommunes = this.allCommunes.filter((c: Commune) => c.province && c.province.id === data.provinceId);
                        this.communes.set(filteredCommunes);
                    }
                        this.isLoading.set(false);
                },
                error: (error: any) => {
                    this.notificationService.error('Erreur lors du chargement des paramètres');
                    this.isLoading.set(false);
                }
            });
    }

    loadRegions() {
        this.isLoadingRegions.set(true);
        this.referentielService.getAllRegions()
            .subscribe({
                next: (response) => {
                    this.regions.set(response.data || []);
                    this.isLoadingRegions.set(false);
                },
                error: (error: any) => {
                    this.isLoadingRegions.set(false);
                }
            });
    }

    // Suppression des méthodes de chargement dynamique, tout est filtré côté front

    submit() {
        if (this.form.invalid || this.isSaving()) {
            Object.keys(this.form.controls).forEach(key => {
                const control = this.form.get(key);
                if (control?.invalid) {
                    control.markAsTouched();
                }
            });
            return;
        }

        const raw = this.form.getRawValue();
        const request: UpdateParametreMutuelleRequest = {
            nom: raw.nom,
            abbreviation: raw.abbreviation || undefined,
            adresse: raw.adresse,
            telephone: raw.telephone || undefined,
            email: raw.email || undefined,
            siteWeb: raw.siteWeb || undefined,
            type: raw.type,
            dureeObservationMois: raw.dureeObservationMois || undefined,
            montantCotisation: raw.montantCotisation || undefined,
            alerteDureePenaliteJours: raw.alerteDureePenaliteJours || undefined,
            regionId: raw.regionId,
            provinceId: raw.provinceId,
            communeId: raw.communeId,
            unionId: raw.unionId || undefined
        } as any;

        this.isSaving.set(true);
        this.parametreService.updateParametres(request)
            .subscribe({
                next: (data: ParametreMutuelle) => {
                    this.parametres.set(data);
                    this.notificationService.success('Paramètres mis à jour avec succès');
                    this.isSaving.set(false);
                },
                error: (error: any) => {
                    const message = error.error?.message || 'Erreur lors de la mise à jour des paramètres';
                    this.notificationService.error(message);
                    this.isSaving.set(false);
                }
            });
    }

    resetForm() {
        if (this.parametres()) {
            this.loadParametres();
        }
    }
}
