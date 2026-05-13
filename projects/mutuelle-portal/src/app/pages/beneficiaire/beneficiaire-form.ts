import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, ValidatorFn, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { PersonneAChargeService, AdherentAPIService, LocaliteAPIService } from '@mutuelle/core';
import { PersonneACharge } from '@mutuelle/core';
import { Localite } from 'projects/core/src/lib/models/localite.model';
import { Adherent as AdherentAPI } from 'projects/core/src/lib/models/adherent.model';
import { NotificationService } from 'ui-kit';
import { environment } from '../../../environments/environment';

@Component({
    selector: 'app-beneficiaire-form',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterLink],
    templateUrl: './beneficiaire-form.html'
})
export class BeneficiaireForm implements OnInit {
    private fb = inject(FormBuilder);
    private router = inject(Router);
    private route = inject(ActivatedRoute);
    private personneService = inject(PersonneAChargeService);
    private adherentService = inject(AdherentAPIService);
    private localiteService = inject(LocaliteAPIService);
    private notificationService = inject(NotificationService);

    form: FormGroup;
    isEditMode = signal(false);
    loading = signal(false);
    personneId: string | null = null;

    // Gestion de la photo
    selectedPhoto = signal<File | null>(null);
    photoPreview = signal<string | null>(null);
    photoError = signal<string | null>(null);
    photoInputElement: HTMLInputElement | null = null;
    currentPhotoUrl = signal<string | null>(null);

    adherentsOptions = signal<AdherentAPI[]>([]);
    localitesOptions = signal<Localite[]>([]);

    private selectedAdherentId = signal<string>('');
    private selectedLocaliteId = signal<string>('');
    
    // Pour le select searchable d'adhérent
    searchAdherent = signal('');
    showAdherentDropdown = signal(false);
    
    selectedAdherent = computed<AdherentAPI | null>(() =>
        this.adherentsOptions().find((adh) => adh.id === this.selectedAdherentId()) ?? null
    );
    selectedLocalite = computed<Localite | null>(() =>
        this.localitesOptions().find((loc) => loc.id === this.selectedLocaliteId()) ?? null
    );

    private pastDateValidator(): ValidatorFn {
        return (control: AbstractControl): ValidationErrors | null => {
            if (!control.value) {
                return null;
            }
            const selectedDate = new Date(control.value);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            if (selectedDate >= today) {
                return { futureDate: 'La date de naissance doit être dans le passé' };
            }
            return null;
        };
    }

    constructor() {
        this.form = this.fb.group({
            adherentId: ['', Validators.required],
            nom: ['', Validators.required],
            prenom: ['', Validators.required],
            sexe: ['M', Validators.required],
            dateNaissance: ['', [Validators.required, this.pastDateValidator()]],
            dateAdhesion: ['', Validators.required],
            lienParente: ['', Validators.required],
            localiteId: ['', Validators.required],
            situationMatrimoniale: ['', Validators.required],
            lieuNaissance: ['', Validators.required],
            adresse: ['', Validators.required],
            telephone: ['', [Validators.required, Validators.pattern(/^[0-9+ ]{8,}$/)]],
            email: ['', [Validators.required, Validators.email]],
            fonction: [''],
            statut: ['ACTIF']
        });

        this.form.get('adherentId')?.valueChanges.subscribe((id) => {
            this.selectedAdherentId.set(id ?? '');
        });

        this.form.get('localiteId')?.valueChanges.subscribe((id) => {
            this.selectedLocaliteId.set(id ?? '');
        });
    }

    ngOnInit(): void {
        this.loadAdherents();
        this.loadLocalites();

        // Vérifier si un adherentId est passé en query param
        this.route.queryParams.subscribe(params => {
            const adherentId = params['adherentId'];
            if (adherentId) {
                // Attendre que les adhérents soient chargés avant de pré-sélectionner
                setTimeout(() => {
                    this.form.patchValue({ adherentId });
                }, 500);
            }
        });

        this.personneId = this.route.snapshot.paramMap.get('id');
        if (this.personneId && this.personneId !== 'new') {
            this.isEditMode.set(true);
            this.loadPersonne();
        }
    }

    loadAdherents(): void {
        this.adherentService.getAdherents(0, 1000, 'nom,asc').subscribe({
            next: (response) => {
                this.adherentsOptions.set(response.content);
            },
            error: (err) => {
                this.notificationService.error('Erreur lors du chargement des adhérents');
            }
        });
    }

    loadLocalites(): void {
        this.localiteService.getLocalites(0, 1000, 'nom,asc').subscribe({
            next: (response) => {
                this.localitesOptions.set(response.content);
            },
            error: (err) => {
                this.notificationService.error('Erreur lors du chargement des localités');
            }
        });
    }

    loadPersonne(): void {
        if (!this.personneId) return;

        this.loading.set(true);
        this.personneService.getPersonneACharge(this.personneId).subscribe({
            next: (personne) => {
                this.updateForm(personne);
                this.loading.set(false);
            },
            error: (err) => {
                this.notificationService.error(`Erreur lors du chargement: ${err.status} - ${err.message || 'Erreur inconnue'}`);
                this.loading.set(false);
                // Don't navigate away - let user see the error
            }
        });
    }

    updateForm(personne: PersonneACharge) {
        let birthDate = '';
        if (personne.dateNaissance) {
            const d = new Date(personne.dateNaissance);
            birthDate = d.toISOString().split('T')[0];
        }
        let adhesionDate = '';
        if (personne.dateAdhesion) {
            const d = new Date(personne.dateAdhesion);
            adhesionDate = d.toISOString().split('T')[0];
        }
        this.form.patchValue({
            adherentId: personne.adherentId,
            nom: personne.nom,
            prenom: personne.prenom,
            sexe: personne.sexe,
            dateNaissance: birthDate,
            dateAdhesion: adhesionDate,
            lienParente: personne.lienParente,
            localiteId: personne.localiteId || '',
            situationMatrimoniale: personne.situationMatrimoniale || '',
            lieuNaissance: personne.lieuNaissance || '',
            adresse: personne.adresse || '',
            telephone: personne.telephone || '',
            email: personne.email || '',
            fonction: personne.fonction || '',
            statut: personne.statut
        }, { emitEvent: false });

        this.selectedAdherentId.set(personne.adherentId);
        this.selectedLocaliteId.set(personne.localiteId || '');
        
        // Charger la photo existante si elle existe
        if (personne.photoUrl) {
            this.currentPhotoUrl.set(this.getPhotoUrl(personne.photoUrl));
        }
    }

    onSubmit() {
        // Vérifier que la photo est fournie en mode création
        if (!this.isEditMode() && !this.selectedPhoto()) {
            this.notificationService.error('La photo est obligatoire');
            return;
        }
        
        if (this.form.invalid) {
            const errors = this.getFormValidationErrors();
            const invalidFields = Object.keys(errors).map(key => {
                const fieldLabels: { [key: string]: string } = {
                    'adherentId': 'Adhérent',
                    'nom': 'Nom',
                    'prenom': 'Prénom',
                    'sexe': 'Sexe',
                    'dateNaissance': 'Date de naissance',
                    'lienParente': 'Lien de parenté',
                    'telephone': 'Téléphone',
                    'email': 'Email'
                };
                return fieldLabels[key] || key;
            }).join(', ');
            
            this.form.markAllAsTouched();
            this.notificationService.error(`Champs invalides : ${invalidFields}`);
            return;
        }

        this.loading.set(true);
        const formValue = this.form.getRawValue();

        if (this.isEditMode() && this.personneId) {
            const payload = {
                nom: formValue.nom,
                prenom: formValue.prenom,
                sexe: formValue.sexe,
                dateNaissance: formValue.dateNaissance,
                dateAdhesion: formValue.dateAdhesion,
                lienParente: formValue.lienParente,
                localiteId: formValue.localiteId || undefined,
                situationMatrimoniale: formValue.situationMatrimoniale || undefined,
                lieuNaissance: formValue.lieuNaissance || undefined,
                adresse: formValue.adresse || undefined,
                telephone: formValue.telephone || undefined,
                email: formValue.email || undefined,
                fonction: formValue.fonction || undefined,
                statut: formValue.statut,
                photo: this.selectedPhoto() ?? undefined
            };

            this.personneService.updatePersonneACharge(this.personneId, payload).subscribe({
                next: () => {
                    this.notificationService.success(`Personne à charge ${payload.nom} ${payload.prenom} mise à jour`);
                    this.loading.set(false);
                    setTimeout(() => this.router.navigate(['/personnes-a-charge']), 300);
                },
                error: (err) => {
                    this.loading.set(false);
                    
                    if (err.status === 400 && err.error?.errors) {
                        const errorMessages = Object.entries(err.error.errors)
                            .map(([field, message]) => `${message}`)
                            .join(', ');
                        this.notificationService.error(errorMessages);
                    } else {
                        this.notificationService.error(err.error?.message || 'Erreur lors de la mise à jour');
                    }
                }
            });
        } else {
            const photo = this.selectedPhoto();
            if (!photo) {
                this.notificationService.error('La photo est obligatoire');
                this.loading.set(false);
                return;
            }
            
            const payload = {
                adherentId: formValue.adherentId,
                nom: formValue.nom,
                prenom: formValue.prenom,
                sexe: formValue.sexe,
                dateNaissance: formValue.dateNaissance,
                dateAdhesion: formValue.dateAdhesion,
                lienParente: formValue.lienParente,
                localiteId: formValue.localiteId || undefined,
                situationMatrimoniale: formValue.situationMatrimoniale || undefined,
                lieuNaissance: formValue.lieuNaissance || undefined,
                adresse: formValue.adresse || undefined,
                telephone: formValue.telephone || undefined,
                email: formValue.email || undefined,
                fonction: formValue.fonction || undefined,
                photo: photo
            };

            this.personneService.createPersonneACharge(payload).subscribe({
                next: () => {
                    this.notificationService.success(`Personne à charge ${payload.nom} ${payload.prenom} créée`);
                    this.loading.set(false);
                    setTimeout(() => this.router.navigate(['/personnes-a-charge']), 300);
                },
                error: (err) => {
                    this.loading.set(false);
                    
                    if (err.status === 400 && err.error?.errors) {
                        const errorMessages = Object.entries(err.error.errors)
                            .map(([field, message]) => `${message}`)
                            .join(', ');
                        this.notificationService.error(errorMessages);
                    } else {
                        this.notificationService.error(err.error?.message || 'Erreur lors de la création');
                    }
                }
            });
        }
    }

    getFormValidationErrors() {
        const errors: any = {};
        Object.keys(this.form.controls).forEach(key => {
            const controlErrors = this.form.get(key)?.errors;
            if (controlErrors) {
                errors[key] = controlErrors;
            }
        });
        return errors;
    }

    // Recherche et sélection d'adhérent
    get filteredAdherents(): AdherentAPI[] {
        const search = this.searchAdherent().toLowerCase();
        if (!search) {
            return this.adherentsOptions();
        }
        return this.adherentsOptions().filter(a => 
            a.nom.toLowerCase().includes(search) ||
            a.prenom.toLowerCase().includes(search) ||
            a.matricule?.toLowerCase().includes(search)
        );
    }

    selectAdherent(adherent: AdherentAPI): void {
        this.form.patchValue({ adherentId: adherent.id });
        this.showAdherentDropdown.set(false);
        this.searchAdherent.set('');
    }

    toggleAdherentDropdown(): void {
        this.showAdherentDropdown.set(!this.showAdherentDropdown());
        if (this.showAdherentDropdown()) {
            setTimeout(() => {
                const input = document.getElementById('search-adherent');
                input?.focus();
            }, 100);
        }
    }

    clearAdherent(): void {
        this.form.patchValue({ adherentId: '' });
        this.searchAdherent.set('');
    }

    /**
     * Gestion de la sélection de photo
     */
    onPhotoSelected(event: Event): void {
        this.photoError.set(null);
        const input = event.target as HTMLInputElement;
        this.photoInputElement = input;
        
        if (!input.files || input.files.length === 0) {
            this.selectedPhoto.set(null);
            this.photoPreview.set(null);
            return;
        }

        const file = input.files[0];

        if (!file.type.startsWith('image/')) {
            this.photoError.set('Le fichier doit être une image');
            this.selectedPhoto.set(null);
            this.photoPreview.set(null);
            this.notificationService.error('Le fichier doit être une image');
            return;
        }

        const maxSize = 5 * 1024 * 1024;
        if (file.size > maxSize) {
            this.photoError.set('La taille de l\'image ne doit pas dépasser 5MB');
            this.selectedPhoto.set(null);
            this.photoPreview.set(null);
            this.notificationService.error('La taille de l\'image ne doit pas dépasser 5MB');
            return;
        }

        this.selectedPhoto.set(file);

        const reader = new FileReader();
        reader.onload = (e: ProgressEvent<FileReader>) => {
            if (e.target?.result) {
                this.photoPreview.set(e.target.result as string);
            }
        };
        reader.readAsDataURL(file);
    }

    resetPhoto(): void {
        this.selectedPhoto.set(null);
        this.photoPreview.set(null);
        this.photoError.set(null);
        
        if (this.photoInputElement) {
            this.photoInputElement.value = '';
        }
    }

    getPhotoUrl(photoUrl: string | null | undefined): string | null {
        if (!photoUrl) return null;
        
        if (photoUrl.startsWith('http')) {
            return photoUrl;
        }
        
        const baseUrl = environment.apiUrl.replace('/api/v1', '');
        return `${baseUrl}${photoUrl.startsWith('/') ? '' : '/'}${photoUrl}`;
    }
}
