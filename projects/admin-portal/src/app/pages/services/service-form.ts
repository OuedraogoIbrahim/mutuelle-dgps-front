import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ServiceService } from '../../services/service.service';
// import { CategorieServiceService } from '../../services/categorie-service.service';
// import { CategorieService } from '../../models/categorie-service.models';
import { CreateServiceDto, UpdateServiceDto } from '../../models/service.models';

@Component({
  selector: 'app-service-form',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  templateUrl: './service-form.html'
})
export class ServiceFormComponent implements OnInit {
  serviceForm: FormGroup;
  // categories: CategorieService[] = [];
  isEditMode = false;
  serviceId: number | null = null;
  loading = false;
  saving = false;
  error = '';

  constructor(
    private fb: FormBuilder,
    private serviceService: ServiceService,
    // private categorieServiceService: CategorieServiceService,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    this.serviceForm = this.initForm();
  }

  ngOnInit(): void {
    // this.loadCategories();

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.serviceId = parseInt(id, 10);
      this.serviceForm.get('code')?.disable();
      this.loadService();
    }
  }

  initForm(): FormGroup {
    return this.fb.group({
      code: ['', Validators.required],
      libelle: ['', Validators.required],
      categorieId: [null, Validators.required],
      description: ['']
    });
  }

  // loadCategories(): void {
  //   this.categorieServiceService.getCategoriesServices().subscribe({
  //     next: (categories) => {
  //       // Filter only active categories
  //       this.categories = categories.filter(cat => cat.statut === 'ACTIVE');
  //       this.cdr.markForCheck();
  //     },
  //     error: (err) => {
  //       this.error = 'Erreur lors du chargement des catÃ©gories';
  //       console.error('Error loading categories:', err);
  //       this.cdr.markForCheck();
  //     }
  //   });
  // }

  loadService(): void {
    if (!this.serviceId) return;

    this.loading = true;
    this.serviceService.getServiceById(this.serviceId.toString()).subscribe({
      next: (service) => {
        this.serviceForm.patchValue({
          code: service.code,
          libelle: service.libelle,
          categorieId: service.categorieId,
          description: service.description
        });
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.error = 'Erreur lors du chargement du service';
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  onSubmit(): void {
    if (this.serviceForm.invalid) {
      Object.keys(this.serviceForm.controls).forEach(key => {
        this.serviceForm.get(key)?.markAsTouched();
      });
      return;
    }

    this.saving = true;
    this.error = '';

    const formData = this.serviceForm.getRawValue();

    if (this.isEditMode && this.serviceId) {
      const updateDto: UpdateServiceDto = {
        libelle: formData.libelle,
        categorieId: formData.categorieId,
        description: formData.description || null
      };

      this.serviceService.updateService(this.serviceId.toString(), updateDto).subscribe({
        next: () => {
          this.router.navigate(['/services']);
        },
        error: (err) => {
          this.error = 'Erreur lors de la modification du service';
          this.saving = false;
          this.cdr.markForCheck();
        }
      });
    } else {
      const createDto: CreateServiceDto = {
        code: formData.code,
        libelle: formData.libelle,
        categorieId: formData.categorieId,
        description: formData.description || null
      };

      this.serviceService.createService(createDto).subscribe({
        next: () => {
          this.router.navigate(['/services']);
        },
        error: (err) => {
          if (err.status === 409) {
            this.error = 'Un service avec ce code existe dÃ©jÃ ';
          } else {
            this.error = 'Erreur lors de la crÃ©ation du service';
          }
          this.saving = false;
          this.cdr.markForCheck();
        }
      });
    }
  }
}

