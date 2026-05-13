import { Component, signal, inject, OnInit, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { createIcons, icons } from 'lucide';
import { ActualiteAdminService } from '../../services/actualite-admin.service';
import { ActualiteAdmin } from '../../models/actualite-admin.model';
import { NotificationService } from 'ui-kit';

@Component({
  selector: 'app-actualite-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './actualite-form.html',
  styleUrl: './actualite-form.css'
})
export class ActualiteFormComponent implements OnInit, AfterViewInit {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private actualiteService = inject(ActualiteAdminService);
  private notificationService = inject(NotificationService);

  form!: FormGroup;
  isEditMode = signal(false);
  isLoading = signal(false);
  isSaving = signal(false);
  actualiteId: string | null = null;
  currentActualite = signal<ActualiteAdmin | null>(null);
  selectedImageFile: File | null = null;
  imagePreviewUrl = signal<string | null>(null);

  ngOnInit(): void {
    this.initForm();
    
    // VÃ©rifier si mode Ã©dition
    this.actualiteId = this.route.snapshot.paramMap.get('id');
    if (this.actualiteId) {
      this.isEditMode.set(true);
      this.loadActualite(this.actualiteId);
    }
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      createIcons({ icons });
    }, 100);
  }

  initForm(): void {
    this.form = this.fb.group({
      titre: ['', [Validators.required, Validators.maxLength(200)]],
      description: ['', [Validators.required]]
    });
  }

  loadActualite(id: string): void {
    this.isLoading.set(true);
    
    this.actualiteService.getActualiteById(id).subscribe({
      next: (actualite) => {
        this.currentActualite.set(actualite);
        
        // VÃ©rifier si l'actualitÃ© est modifiable (mutuelleId doit Ãªtre null)
        if (actualite.mutuelleId !== null) {
          this.notificationService.warning('Cette actualitÃ© appartient Ã  une mutuelle et ne peut pas Ãªtre modifiÃ©e par l\'admin');
          this.router.navigate(['/actualites']);
          return;
        }

        // VÃ©rifier le statut
        if (actualite.statut !== 'SOUMIS') {
          this.notificationService.warning('Seules les actualitÃ©s soumises peuvent Ãªtre modifiÃ©es');
          this.router.navigate(['/actualites']);
          return;
        }

        this.form.patchValue({
          titre: actualite.titre,
          description: actualite.description
        });
        
        // DÃ©finir l'URL de prÃ©visualisation si l'image existe
        if (actualite.image) {
          this.imagePreviewUrl.set(actualite.image);
        }
        
        this.isLoading.set(false);
        setTimeout(() => createIcons({ icons }), 100);
      },
      error: (error) => {
        this.notificationService.error('Erreur lors du chargement de l\'actualitÃ©');
        this.router.navigate(['/actualites']);
      }
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.markFormGroupTouched(this.form);
      this.notificationService.warning('Veuillez remplir tous les champs obligatoires');
      return;
    }

    this.isSaving.set(true);

    if (this.isEditMode()) {
      // En mode Ã©dition, mettre Ã  jour les donnÃ©es texte
      const updateData = {
        titre: this.form.value.titre.trim(),
        description: this.form.value.description.trim()
      };
      
      this.actualiteService.updateActualite(this.actualiteId!, updateData).subscribe({
        next: () => {
          // Si une nouvelle image a Ã©tÃ© sÃ©lectionnÃ©e, la mettre Ã  jour sÃ©parÃ©ment
          if (this.selectedImageFile) {
            this.updateImage();
          } else {
            this.notificationService.success('ActualitÃ© modifiÃ©e avec succÃ¨s');
            this.router.navigate(['/actualites']);
          }
        },
        error: (error) => {
          this.notificationService.error(error.error?.message || 'Erreur lors de la modification de l\'actualitÃ©');
          this.isSaving.set(false);
        }
      });
    } else {
      // En mode crÃ©ation, utiliser FormData avec l'image
      const formData = new FormData();
      
      const actualiteData = {
        titre: this.form.value.titre.trim(),
        description: this.form.value.description.trim()
      };
      
      formData.append('actualite', new Blob([JSON.stringify(actualiteData)], { type: 'application/json' }));
      
      if (this.selectedImageFile) {
        formData.append('image', this.selectedImageFile);
      }
      
      this.actualiteService.createActualite(formData).subscribe({
        next: () => {
          this.notificationService.success('ActualitÃ© crÃ©Ã©e avec succÃ¨s');
          this.router.navigate(['/actualites']);
        },
        error: (error) => {
          this.notificationService.error(error.error?.message || 'Erreur lors de la crÃ©ation de l\'actualitÃ©');
          this.isSaving.set(false);
        }
      });
    }
  }

  updateImage(): void {
    if (!this.selectedImageFile || !this.actualiteId) return;
    
    const formData = new FormData();
    formData.append('image', this.selectedImageFile);
    
    this.actualiteService.updateActualiteImage(this.actualiteId, formData).subscribe({
      next: () => {
        this.notificationService.success('ActualitÃ© et image mises Ã  jour avec succÃ¨s');
        this.router.navigate(['/actualites']);
      },
      error: (error: any) => {
        this.notificationService.error(error.error?.message || 'Erreur lors de la mise Ã  jour de l\'image');
        this.isSaving.set(false);
      }
    });
  }

  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      
      // VÃ©rifier le type de fichier
      if (!file.type.startsWith('image/')) {
        this.notificationService.error('Veuillez sÃ©lectionner une image valide');
        return;
      }
      
      this.selectedImageFile = file;
      
      // CrÃ©er une prÃ©visualisation
      const reader = new FileReader();
      reader.onload = (e) => {
        this.imagePreviewUrl.set(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  }

  removeImage(): void {
    this.selectedImageFile = null;
    this.imagePreviewUrl.set(null);
    
    // RÃ©initialiser l'input file
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }
  }

  cancel(): void {
    this.router.navigate(['/actualites']);
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();

      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.form.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.form.get(fieldName);
    
    if (field?.hasError('required')) {
      return 'Ce champ est requis';
    }
    
    if (field?.hasError('maxlength')) {
      const maxLength = field.errors?.['maxlength'].requiredLength;
      return `Maximum ${maxLength} caractÃ¨res`;
    }
    
    return '';
  }
}

