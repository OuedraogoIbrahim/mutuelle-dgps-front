import { Component, OnInit, inject, signal, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ConventionService, UpdateConventionDto, Convention } from '../../services/convention.service';
import { CentreSanteService, CentreSanteMutuelle } from '../../services/centre-sante.service';
import { NotificationService } from 'ui-kit';
import { createIcons, icons } from 'lucide';

@Component({
    selector: 'app-convention-edit',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './convention-edit.html'
})
export class ConventionEditComponent implements OnInit, AfterViewInit {
    private fb = inject(FormBuilder);
    private conventionService = inject(ConventionService);
    private centreSanteService = inject(CentreSanteService);
    private router = inject(Router);
    private route = inject(ActivatedRoute);
    private notificationService = inject(NotificationService);

    conventionForm!: FormGroup;
    loading = signal(true);
    saving = signal(false);
    error = signal('');
    validationErrors = signal<Record<string, string>>({});
    convention = signal<Convention | null>(null);
    
    centresSante = signal<CentreSanteMutuelle[]>([]);
    loadingCentres = signal(true);
    searchTerm = signal<string>('');
    
    selectedFile: File | null = null;
    selectedFileName = signal<string>('');
    existingFile = signal<string>('');

    conventionId: string = '';

    ngOnInit() {
        this.conventionId = this.route.snapshot.params['id'];
        this.initForm();
        this.loadCentresSante();
        this.loadConvention();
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

    loadConvention() {
        this.loading.set(true);
        this.error.set('');

        this.conventionService.getConventionById(this.conventionId).subscribe({
            next: (data) => {
                this.convention.set(data);
                
                // Pré-remplir le formulaire
                this.conventionForm.patchValue({
                    reference: data.reference,
                    dateDebut: data.dateDebut,
                    tauxCouverture: data.tauxCouverture,
                    delaiContractuel: data.delaiContractuel || null,
                    centresSanteIds: data.centresSante.map(c => c.id)
                });
                
                if (data.fichierConvention) {
                    this.existingFile.set(data.fichierConvention);
                }
                
                this.loading.set(false);
                setTimeout(() => createIcons({ icons }), 0);
            },
            error: (err) => {
                this.error.set('Erreur lors du chargement de la convention');
                this.loading.set(false);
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
            
            if (file.type !== 'application/pdf') {
                this.notificationService.error('Seuls les fichiers PDF sont autorisés');
                input.value = '';
                this.selectedFile = null;
                this.selectedFileName.set('');
                return;
            }
            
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

        const formData: UpdateConventionDto = this.conventionForm.value;

        this.conventionService.updateConvention(this.conventionId, formData, this.selectedFile || undefined).subscribe({
            next: (response: any) => {
                this.notificationService.success('Convention modifiée avec succès');
                this.router.navigate(['/conventions']);
            },
            error: (err) => {
                if (err.status === 400 && err.error?.errors) {
                    this.validationErrors.set(err.error.errors);
                    this.error.set(err.error.message || 'Erreur de validation');
                } else if (err.status === 409) {
                    this.error.set('Une convention avec cette référence existe déjà');
                } else {
                    this.error.set(err.error?.message || 'Erreur lors de la modification de la convention');
                }
                
                this.saving.set(false);
            }
        });
    }

    cancel() {
        this.router.navigate(['/conventions']);
    }

    downloadFile() {
        if (!this.conventionId) return;
        
        this.conventionService.downloadConventionFile(this.conventionId).subscribe({
            next: (blob) => {
                const url = window.URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.setAttribute('download', `convention_${this.conventionId}.pdf`);
                document.body.appendChild(link);
                link.click();
                link.remove();
                window.URL.revokeObjectURL(url);
            },
            error: (err) => {
                this.notificationService.error('Erreur lors du téléchargement du fichier');
            }
        });
    }
}
