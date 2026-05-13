import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, ValidatorFn, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { AdherentAPIService } from '@mutuelle/core';
import { CreateAdherentRequest, UpdateAdherentRequest } from '@mutuelle/core';
import { LocaliteAPIService } from '@mutuelle/core';
import { Localite } from 'projects/core/src/lib/models/localite.model';
import { SystemeAdhesionAPIService } from '@mutuelle/core';
import { SystemeAdhesion } from 'projects/core/src/lib/models/systeme-adhesion.model';
import { NotificationService } from 'ui-kit';
import { environment } from '../../../environments/environment';

@Component({
    selector: 'app-adherent-form',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterLink],
    templateUrl: './adherent-form.html'
})
export class AdherentForm implements OnInit {
    private fb = inject(FormBuilder);
    private router = inject(Router);
    private route = inject(ActivatedRoute);
    private adherentService = inject(AdherentAPIService);
    private localiteService = inject(LocaliteAPIService);
    private systemeService = inject(SystemeAdhesionAPIService);
    private notificationService = inject(NotificationService);

    adherentForm: FormGroup;
    isEditMode = signal(false);
    loading = signal(false);
    adherentId: string | null = null;

    // Gestion de la photo
    selectedPhoto = signal<File | null>(null);
    photoPreview = signal<string | null>(null);
    photoError = signal<string | null>(null);
    photoInputElement: HTMLInputElement | null = null;
    currentPhotoUrl = signal<string | null>(null); // Photo existante en mode édition

    // Données chargées depuis l'API
    localitesOptions = signal<Localite[]>([]);
    systemesOptions = signal<SystemeAdhesion[]>([]);

    private selectedLocaliteId = signal<string>('');
    private selectedSystemeId = signal<string>('');
    
    selectedLocalite = computed<Localite | null>(() =>
        this.localitesOptions().find((loc) => loc.id === this.selectedLocaliteId()) ?? null
    );
    selectedSysteme = computed<SystemeAdhesion | null>(() =>
        this.systemesOptions().find((sys) => sys.id === this.selectedSystemeId()) ?? null
    );

    // Validateur personnalisé pour vérifier que la date est dans le passé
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
        this.adherentForm = this.fb.group({
            matricule: [''],
            nom: ['', Validators.required],
            prenom: ['', Validators.required],
            dateNaissance: ['', [Validators.required, this.pastDateValidator()]],
            dateAdhesion: ['', Validators.required],
            sexe: ['M', Validators.required],
            profession: [''],
            telephone: ['', [Validators.required, Validators.pattern(/^[0-9+ ]{8,}$/)]],
            email: ['', [Validators.email]],
            adresse: ['', Validators.required],
            localiteId: ['', Validators.required],
            systemeAdhesionId: ['', Validators.required],
            montantAdhesion: [0, [Validators.required, Validators.min(0)]],
            montantCotisation: [null, [Validators.required, Validators.min(0)]],
            statut: ['ACTIF']
        });

        this.adherentForm.get('systemeAdhesionId')?.valueChanges.subscribe((id) => {
            this.selectedSystemeId.set(id ?? '');
            const systeme = this.systemesOptions().find((sys) => sys.id === id);
            if (systeme) {
                this.adherentForm.patchValue(
                    {
                        montantAdhesion: systeme.montantAdhesion,
                        montantCotisation: systeme.montantCotisation
                    },
                    { emitEvent: false }
                );
            }
        });

        this.adherentForm.get('localiteId')?.valueChanges.subscribe((id) => {
            this.selectedLocaliteId.set(id ?? '');
        });
    }

    ngOnInit() {
        // Charger les données de référence depuis l'API
        this.loadLocalites();
        this.loadSystemesAdhesion();

        this.adherentId = this.route.snapshot.paramMap.get('id');
        if (this.adherentId && this.adherentId !== 'new') {
            this.isEditMode.set(true);
            this.loadAdherent(this.adherentId);
        } else {
            this.isEditMode.set(false);
        }

        if (this.isEditMode()) {
            this.adherentForm.get('matricule')?.disable();
        }
    }

    loadLocalites(): void {
        this.localiteService.getLocalites(0, 1000).subscribe({
            next: (response) => {
                this.localitesOptions.set(response.content);
            },
            error: (error) => {
                this.notificationService.error('Erreur lors du chargement des localités');
            }
        });
    }

    loadSystemesAdhesion(): void {
        this.systemeService.getSystemesAdhesion(0, 1000, undefined, 'ACTIF').subscribe({
            next: (response) => {
                this.systemesOptions.set(response.content);
            },
            error: (error) => {
                this.notificationService.error('Erreur lors du chargement des systèmes d\'adhésion');
            }
        });
    }

    loadAdherent(id: string) {
        this.loading.set(true);
        this.adherentService.getAdherentById(id).subscribe({
            next: (adherent) => {
                this.updateForm(adherent);
                // Charger la photo existante si elle existe
                if (adherent.photoUrl) {
                    this.currentPhotoUrl.set(this.getPhotoUrl(adherent.photoUrl));
                }
                this.loading.set(false);
            },
            error: (err) => {
                this.notificationService.error('Erreur chargement adhérent');
                this.router.navigate(['/adherents']);
                this.loading.set(false);
            }
        });
    }

    updateForm(adherent: any) {
        let birthDate = '';
        if (adherent.dateNaissance) {
            const d = new Date(adherent.dateNaissance);
            birthDate = d.toISOString().split('T')[0];
        }
        let adhesionDate = '';
        if (adherent.dateAdhesion) {
            const d = new Date(adherent.dateAdhesion);
            adhesionDate = d.toISOString().split('T')[0];
        }
        this.adherentForm.patchValue({
            matricule: adherent.matricule,
            nom: adherent.nom,
            prenom: adherent.prenom,
            dateNaissance: birthDate,
            dateAdhesion: adhesionDate,
            sexe: adherent.sexe,
            profession: adherent.profession,
            telephone: adherent.telephone,
            email: adherent.email,
            adresse: adherent.adresse,
            localiteId: adherent.localiteId || '',
            systemeAdhesionId: adherent.systemeAdhesionId || '',
            statut: adherent.statut,
            montantAdhesion: adherent.montantAdhesion ?? 0,
            montantCotisation: adherent.montantCotisation ?? null
        }, { emitEvent: false });

        this.selectedLocaliteId.set(adherent.localiteId || '');
        this.selectedSystemeId.set(adherent.systemeAdhesionId || '');
    }

    onSubmit() {
        // Vérifier que la photo est fournie en mode création
        if (!this.isEditMode() && !this.selectedPhoto()) {
            this.notificationService.error('La photo est obligatoire');
            return;
        }
        
        if (this.adherentForm.invalid) {
            const errors = this.getFormValidationErrors();
            
            const invalidFields = Object.keys(errors).map(key => {
                const fieldLabels: { [key: string]: string } = {
                    'nom': 'Nom',
                    'prenom': 'Prénom',
                    'dateNaissance': 'Date de naissance',
                    'sexe': 'Sexe',
                    'telephone': 'Téléphone',
                    'email': 'Email',
                    'adresse': 'Adresse',
                    'localiteId': 'Localité',
                    'systemeAdhesionId': 'Système d\'adhésion',
                    'montantAdhesion': 'Montant adhésion',
                    'montantCotisation': 'Montant cotisation'
                };
                return fieldLabels[key] || key;
            }).join(', ');
            
            this.adherentForm.markAllAsTouched();
            this.notificationService.error(`Champs invalides : ${invalidFields}`);
            return;
        }

        this.loading.set(true);
        const formValue = this.adherentForm.getRawValue();

        if (this.isEditMode() && this.adherentId) {
            const payload: UpdateAdherentRequest = {
                nom: formValue.nom,
                prenom: formValue.prenom,
                dateNaissance: formValue.dateNaissance,
                dateAdhesion: formValue.dateAdhesion,
                sexe: formValue.sexe,
                profession: formValue.profession || undefined,
                telephone: formValue.telephone,
                email: formValue.email || undefined,
                adresse: formValue.adresse,
                ville: formValue.adresse,
                localiteId: formValue.localiteId,
                systemeAdhesionId: formValue.systemeAdhesionId,
                montantAdhesion: Number(formValue.montantAdhesion),
                montantCotisation: Number(formValue.montantCotisation || 0),
                photo: this.selectedPhoto() ?? undefined
            };

            this.adherentService.updateAdherent(this.adherentId, payload).subscribe({
                next: () => {
                    this.notificationService.success(`Adhérent ${payload.nom} ${payload.prenom} mis à jour`);
                    this.loading.set(false);
                    setTimeout(() => this.router.navigate(['/adherents']), 300);
                },
                error: (err) => {
                    this.loading.set(false);
                    
                    // Gérer les erreurs de validation du backend (400)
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

            const payload: CreateAdherentRequest = {
                nom: formValue.nom,
                prenom: formValue.prenom,
                dateNaissance: formValue.dateNaissance,
                dateAdhesion: formValue.dateAdhesion,
                sexe: formValue.sexe,
                profession: formValue.profession || undefined,
                telephone: formValue.telephone,
                email: formValue.email || undefined,
                adresse: formValue.adresse,
                ville: formValue.adresse,
                localiteId: formValue.localiteId,
                systemeAdhesionId: formValue.systemeAdhesionId,
                montantAdhesion: Number(formValue.montantAdhesion),
                montantCotisation: Number(formValue.montantCotisation || 0),
                photo: photo
            };

            this.adherentService.createAdherent(payload).subscribe({
                next: () => {
                    this.notificationService.success(`Adhérent ${payload.nom} ${payload.prenom} créé`);
                    this.loading.set(false);
                    setTimeout(() => this.router.navigate(['/adherents']), 300);
                },
                error: (err) => {
                    this.loading.set(false);
                    
                    // Gérer les erreurs de validation du backend (400)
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
        Object.keys(this.adherentForm.controls).forEach(key => {
            const controlErrors = this.adherentForm.get(key)?.errors;
            if (controlErrors) {
                errors[key] = controlErrors;
            }
        });
        return errors;
    }

    getStatutLabel(statut: string): string {
        switch (statut) {
            case 'ACTIF':
                return 'Actif';
            case 'INACTIF':
                return 'Inactif';
            case 'SUSPENDU':
                return 'Suspendu';
            default:
                return statut;
        }
    }

    formatMontant(montant: number) {
        if (!montant) {
            return '—';
        }
        return new Intl.NumberFormat('fr-FR', {
            style: 'currency',
            currency: 'XOF',
            maximumFractionDigits: 0
        }).format(montant);
    }

    /**
     * Gestion de la sélection de photo
     */
    onPhotoSelected(event: Event): void {
        this.photoError.set(null);
        const input = event.target as HTMLInputElement;
        this.photoInputElement = input; // Sauvegarder la référence
        
        if (!input.files || input.files.length === 0) {
            this.selectedPhoto.set(null);
            this.photoPreview.set(null);
            return;
        }

        const file = input.files[0];

        // Validation du type de fichier
        if (!file.type.startsWith('image/')) {
            this.photoError.set('Le fichier doit être une image');
            this.selectedPhoto.set(null);
            this.photoPreview.set(null);
            this.notificationService.error('Le fichier doit être une image');
            return;
        }

        // Validation de la taille (max 5MB)
        const maxSize = 5 * 1024 * 1024;
        if (file.size > maxSize) {
            this.photoError.set('La taille de l\'image ne doit pas dépasser 5MB');
            this.selectedPhoto.set(null);
            this.photoPreview.set(null);
            this.notificationService.error('La taille de l\'image ne doit pas dépasser 5MB');
            return;
        }

        // Enregistrer le fichier
        this.selectedPhoto.set(file);

        // Générer l'aperçu
        const reader = new FileReader();
        reader.onload = (e: ProgressEvent<FileReader>) => {
            if (e.target?.result) {
                this.photoPreview.set(e.target.result as string);
            }
        };
        reader.readAsDataURL(file);
    }

    /**
     * Réinitialiser la photo
     */
    resetPhoto(): void {
        this.selectedPhoto.set(null);
        this.photoPreview.set(null);
        this.photoError.set(null);
        
        // Réinitialiser l'input file
        if (this.photoInputElement) {
            this.photoInputElement.value = '';
        }
    }

    /**
     * Construit l'URL complète de la photo
     */
    getPhotoUrl(photoUrl: string | null | undefined): string | null {
        if (!photoUrl) return null;
        
        // Si l'URL est déjà complète, la retourner telle quelle
        if (photoUrl.startsWith('http')) {
            return photoUrl;
        }
        
        // Sinon, concaténer avec l'URL de base
        const baseUrl = environment.apiUrl.replace('/api/v1', '');
        return `${baseUrl}${photoUrl.startsWith('/') ? '' : '/'}${photoUrl}`;
    }
}
