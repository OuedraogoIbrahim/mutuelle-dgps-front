import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ProvinceService } from '../../services/province.service';
import { RegionService } from '../../services/region.service';
import { CreateProvinceDto, UpdateProvinceDto } from '../../models/province.models';
import { Region } from '../../models/region.models';
import { NotificationService } from 'ui-kit';

@Component({
    selector: 'app-province-form',
    templateUrl: './province-form.html',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule]
})
export class ProvinceFormComponent implements OnInit {
    provinceForm!: FormGroup;
    isEditMode = false;
    provinceId: string | null = null;
    loading = false;
    error = '';
    regions: Region[] = [];
    loadingRegions = false;

    private fb = inject(FormBuilder);
    private provinceService = inject(ProvinceService);
    private regionService = inject(RegionService);
    private route = inject(ActivatedRoute);
    private router = inject(Router);
    private cdr = inject(ChangeDetectorRef);
    private notificationService = inject(NotificationService);

    ngOnInit() {
        this.loadRegions();
        this.initForm();
        this.checkEditMode();
    }

    loadRegions() {
        this.loadingRegions = true;
        this.regionService.getAllRegions().subscribe({
            next: (regions) => {
                this.regions = regions;
                this.loadingRegions = false;
                this.cdr.detectChanges();
            },
            error: (err) => {
                this.error = 'Impossible de charger les rÃ©gions.';
                this.loadingRegions = false;
                this.cdr.detectChanges();
            }
        });
    }

    initForm() {
        this.provinceForm = this.fb.group({
            nom: ['', [Validators.required, Validators.minLength(2)]],
            code: ['', [Validators.required, Validators.minLength(1)]],
            region_id: ['', Validators.required]
        });
    }

    checkEditMode() {
        this.route.params.subscribe(params => {
            if (params['id']) {
                this.isEditMode = true;
                this.provinceId = params['id'];
                this.loadProvince(params['id']);
            }
        });
    }

    loadProvince(id: string) {
        this.loading = true;
        this.provinceService.getProvinceById(id).subscribe({
            next: (province) => {
                this.provinceForm.patchValue({
                    nom: province.nom,
                    code: province.code || '',
                    region_id: province.region?.id || ''
                });
                this.loading = false;
                this.cdr.detectChanges();
            },
            error: (err) => {
                this.error = 'Impossible de charger la province.';
                this.loading = false;
                this.cdr.detectChanges();
            }
        });
    }

    onSubmit() {
        if (this.provinceForm.invalid) {
            Object.keys(this.provinceForm.controls).forEach(key => {
                this.provinceForm.get(key)?.markAsTouched();
            });
            return;
        }

        this.loading = true;
        this.error = '';

        if (this.isEditMode && this.provinceId) {
            this.updateProvince();
        } else {
            this.createProvince();
        }
    }

    createProvince() {
        const dto: CreateProvinceDto = {
            nom: this.provinceForm.value.nom.trim(),
            code: this.provinceForm.value.code.trim(),
            region_id: this.provinceForm.value.region_id
        };


        this.provinceService.createProvince(dto).subscribe({
            next: (province) => {
                this.notificationService.success('Province crÃ©Ã©e avec succÃ¨s');
                setTimeout(() => {
                    this.router.navigate(['/provinces', province.id]);
                }, 1000);
            },
            error: (err) => {
                this.error = err.error?.message || 'Impossible de crÃ©er la province.';
                this.notificationService.error(this.error);
                this.loading = false;
                this.cdr.detectChanges();
            }
        });
    }

    updateProvince() {
        if (!this.provinceId) return;

        const dto: UpdateProvinceDto = {
            nom: this.provinceForm.value.nom.trim(),
            code: this.provinceForm.value.code.trim(),
            region_id: this.provinceForm.value.region_id
        };


        this.provinceService.updateProvince(this.provinceId, dto).subscribe({
            next: () => {
                this.notificationService.success('Province modifiÃ©e avec succÃ¨s');
                setTimeout(() => {
                    this.router.navigate(['/provinces', this.provinceId]);
                }, 1000);
            },
            error: (err) => {
                this.error = err.error?.message || 'Impossible de modifier la province.';
                this.notificationService.error(this.error);
                this.loading = false;
                this.cdr.detectChanges();
            }
        });
    }

    cancel() {
        if (this.isEditMode && this.provinceId) {
            this.router.navigate(['/provinces', this.provinceId]);
        } else {
            this.router.navigate(['/provinces']);
        }
    }

    isFieldInvalid(fieldName: string): boolean {
        const field = this.provinceForm.get(fieldName);
        return !!(field && field.invalid && field.touched);
    }

    getErrorMessage(fieldName: string): string {
        const field = this.provinceForm.get(fieldName);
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

