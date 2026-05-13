import { Component, OnInit, inject, signal, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ConventionService, CreateConventionDto } from '../../services/convention.service';
import { CentreSanteService, CentreSanteMutuelle } from '../../services/centre-sante.service';
import { NotificationService } from 'ui-kit';
import { createIcons, icons } from 'lucide';

@Component({
    selector: 'app-convention-create',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './convention-create.html'
})
export class ConventionCreateComponent implements OnInit, AfterViewInit {
    private fb = inject(FormBuilder);
    private conventionService = inject(ConventionService);
    private centreSanteService = inject(CentreSanteService);
    private router = inject(Router);
    private notificationService = inject(NotificationService);

    conventionForm!: FormGroup;
    saving = signal(false);
    error = signal('');
    validationErrors = signal<Record<string, string>>({});
    
    centresSante = signal<CentreSanteMutuelle[]>([]);
    loadingCentres = signal(true);
    searchTerm = signal<string>('');
    
    selectedFile: File | null = null;
    selectedFileName = signal<string>('');

    ngOnInit() {
        this.initForm();
        this.loadCentresSante();
    }

    ngAfterViewInit() {
        createIcons({ icons });
    }

    private initForm() {
        this.conventionForm = this.fb.group({
            reference: [''],
            dateDebut: ['', Validators.required],
            tauxCouverture: ['', [Validators.required, Validators.min(0), Validators.max(100)]],
            delaiContractuel: [null],
            centresSanteIds: [[], Validators.required]
        });
    }

    loadCentresSante() {
        this.loadingCentres.set(true);
        // Charger tous les centres (pagination large)
        this.centreSanteService.getCentresSante(0, 1000).subscribe({
            next: (response) => {
                this.centresSante.set(response.content);
                this.loadingCentres.set(false);
            },
            error: (err) => {
                this.notificationService.error('Erreur lors du chargement des centres de santé');
                this.loadingCentres.set(false);
            }
        });
    }

    getFilteredCentres(): CentreSanteMutuelle[] {
        const term = this.searchTerm().toLowerCase().trim();
        if (!term) {
            return this.centresSante();
        }
        return this.centresSante().filter(centre => 
            centre.nom.toLowerCase().includes(term) || 
            centre.code.toLowerCase().includes(term)
        );
    }

    onFileSelected(event: Event) {
        const input = event.target as HTMLInputElement;
        if (input.files && input.files.length > 0) {
            const file = input.files[0];
            
            // Vérifier le type
            if (file.type !== 'application/pdf') {
                this.notificationService.error('Seuls les fichiers PDF sont autorisés');
                input.value = '';
                this.selectedFile = null;
                this.selectedFileName.set('');
                return;
            }
            
            // Vérifier la taille (5 MB max)
            if (file.size > 5 * 1024 * 1024) {
                this.notificationService.error('Le fichier ne doit pas dépasser 5 MB');
                input.value = '';
                this.selectedFile = null;
                this.selectedFileName.set('');
                return;
            }
            
            this.selectedFile = file;
            this.selectedFileName.set(file.name);
        }
    }

    removeFile() {
        this.selectedFile = null;
        this.selectedFileName.set('');
        const fileInput = document.getElementById('fichier') as HTMLInputElement;
        if (fileInput) {
            fileInput.value = '';
        }
    }

    toggleCentre(centreId: string) {
        const currentIds: string[] = this.conventionForm.get('centresSanteIds')?.value || [];
        const index = currentIds.indexOf(centreId);
        
        if (index > -1) {
            currentIds.splice(index, 1);
        } else {
            currentIds.push(centreId);
        }
        
        this.conventionForm.patchValue({ centresSanteIds: currentIds });
    }

    isCentreSelected(centreId: string): boolean {
        const currentIds: string[] = this.conventionForm.get('centresSanteIds')?.value || [];
        return currentIds.includes(centreId);
    }

    onSubmit() {
        if (this.conventionForm.invalid) {
            this.conventionForm.markAllAsTouched();
            return;
        }

        this.saving.set(true);
        this.error.set('');
        this.validationErrors.set({});

        const formData: CreateConventionDto = this.conventionForm.value;

        this.conventionService.createConvention(formData, this.selectedFile || undefined).subscribe({
            next: (response: any) => {
                this.notificationService.success('Convention créée avec succès');
                this.router.navigate(['/conventions']);
            },
            error: (err) => {
                if (err.status === 400 && err.error?.errors) {
                    this.validationErrors.set(err.error.errors);
                    this.error.set(err.error.message || 'Erreur de validation');
                } else if (err.status === 409) {
                    this.error.set('Une convention avec cette référence existe déjà');
                } else {
                    this.error.set(err.error?.message || 'Erreur lors de la création de la convention');
                }
                
                this.saving.set(false);
            }
        });
    }

    cancel() {
        this.router.navigate(['/conventions']);
    }
}
