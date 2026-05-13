import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CommuneService } from '../../services/commune.service';
import { ProvinceService } from '../../services/province.service';
import { CreateCommuneDto, UpdateCommuneDto } from '../../models/commune.models';
import { Province } from '../../models/province.models';
import { NotificationService } from 'ui-kit';

@Component({
    selector: 'app-commune-form',
    templateUrl: './commune-form.html',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule]
})
export class CommuneFormComponent implements OnInit {
    communeForm!: FormGroup;
    isEditMode = false;
    communeId: string | null = null;
    loading = false;
    error = '';
    provinces: Province[] = [];
    loadingProvinces = false;

    private fb = inject(FormBuilder);
    private communeService = inject(CommuneService);
    private provinceService = inject(ProvinceService);
    private route = inject(ActivatedRoute);
    private router = inject(Router);
    private cdr = inject(ChangeDetectorRef);
    private notificationService = inject(NotificationService);

    ngOnInit() {
        this.loadProvinces();
        this.initForm();
        this.checkEditMode();
    }

    loadProvinces() {
        this.loadingProvinces = true;
        this.provinceService.getAllProvinces().subscribe({
            next: (provinces) => {
                this.provinces = provinces;
                this.loadingProvinces = false;
                this.cdr.detectChanges();
            },
            error: (err) => {
                this.loadingProvinces = false;
                this.cdr.detectChanges();
            }
        });
    }

    initForm() {
        this.communeForm = this.fb.group({
            nom: ['', [Validators.required, Validators.minLength(2)]],
            code: ['', [Validators.required, Validators.minLength(1)]],
            province_id: ['', Validators.required]
        });
    }

    checkEditMode() {
        this.route.params.subscribe(params => {
            if (params['id']) {
                this.isEditMode = true;
                this.communeId = params['id'];
                this.loadCommune(params['id']);
            }
        });
    }

    loadCommune(id: string) {
        this.loading = true;
        this.communeService.getCommuneById(id).subscribe({
            next: (commune) => {
                this.communeForm.patchValue({
                    nom: commune.nom,
                    code: commune.code || '',
                    province_id: commune.province?.id || ''
                });
                this.loading = false;
                this.cdr.detectChanges();
            },
            error: (err) => {
                this.error = 'Impossible de charger la commune.';
                this.loading = false;
                this.cdr.detectChanges();
            }
        });
    }

    onSubmit() {
        if (this.communeForm.invalid) {
            Object.keys(this.communeForm.controls).forEach(key => {
                this.communeForm.get(key)?.markAsTouched();
            });
            return;
        }

        this.loading = true;
        this.error = '';

        if (this.isEditMode && this.communeId) {
            this.updateCommune();
        } else {
            this.createCommune();
        }
    }

    createCommune() {
        const dto: CreateCommuneDto = {
            nom: this.communeForm.value.nom.trim(),
            code: this.communeForm.value.code.trim(),
            province_id: this.communeForm.value.province_id
        };

        this.communeService.createCommune(dto).subscribe({
            next: (commune) => {
                this.notificationService.success('Commune crÃ©Ã©e avec succÃ¨s');
                setTimeout(() => {
                    this.router.navigate(['/communes', commune.id]);
                }, 1000);
            },
            error: (err) => {
                this.error = err.error?.message || 'Impossible de crÃ©er la commune.';
                this.notificationService.error(this.error);
                this.loading = false;
                this.cdr.detectChanges();
            }
        });
    }

    updateCommune() {
        if (!this.communeId) return;

        const dto: UpdateCommuneDto = {
            nom: this.communeForm.value.nom.trim(),
            code: this.communeForm.value.code.trim(),
            province_id: this.communeForm.value.province_id
        };

        this.communeService.updateCommune(this.communeId, dto).subscribe({
            next: () => {
                this.notificationService.success('Commune modifiÃ©e avec succÃ¨s');
                setTimeout(() => {
                    this.router.navigate(['/communes', this.communeId]);
                }, 1000);
            },
            error: (err) => {
                this.error = err.error?.message || 'Impossible de modifier la commune.';
                this.notificationService.error(this.error);
                this.loading = false;
                this.cdr.detectChanges();
            }
        });
    }

    cancel() {
        if (this.isEditMode && this.communeId) {
            this.router.navigate(['/communes', this.communeId]);
        } else {
            this.router.navigate(['/communes']);
        }
    }

    isFieldInvalid(fieldName: string): boolean {
        const field = this.communeForm.get(fieldName);
        return !!(field && field.invalid && field.touched);
    }

    getErrorMessage(fieldName: string): string {
        const field = this.communeForm.get(fieldName);
        if (!field) return '';

        if (field.hasError('required')) {
            return 'Ce champ est requis';
        }
        if (field.hasError('minlength')) {
            return 'Minimum 2 caractÃ¨res requis';
        }
        return '';
    }
}

