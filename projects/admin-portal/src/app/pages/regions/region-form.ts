import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { RegionService } from '../../services/region.service';
import { NotificationService } from 'ui-kit';
import { Region, CreateRegionDto, UpdateRegionDto } from '../../models/region.models';

@Component({
    selector: 'app-region-form',
    templateUrl: './region-form.html',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterLink]
})
export class RegionFormComponent implements OnInit {
    regionForm: FormGroup;
    loading = false;
    saving = false;
    error = '';
    isEditMode = false;
    regionId: string | null = null;

    private fb = inject(FormBuilder);
    private regionService = inject(RegionService);
    private router = inject(Router);
    private route = inject(ActivatedRoute);
    private cdr = inject(ChangeDetectorRef);
    private notificationService = inject(NotificationService);

    constructor() {
        this.regionForm = this.fb.group({
            code: ['', Validators.required],
            nom: ['', Validators.required]
        });
    }

    ngOnInit() {
        this.regionId = this.route.snapshot.paramMap.get('id');
        if (this.regionId && this.regionId !== 'new') {
            this.isEditMode = true;
            this.loadRegion(this.regionId);
        }
    }

    loadRegion(id: string) {
        this.loading = true;
        this.regionService.getRegionById(id).subscribe({
            next: (region) => {
                this.regionForm.patchValue({
                    code: region.code,
                    nom: region.nom
                });
                this.loading = false;
                this.cdr.detectChanges();
            },
            error: (err) => {
                this.error = err.error?.message || 'Impossible de charger la rÃ©gion.';
                this.loading = false;
                this.cdr.detectChanges();
            }
        });
    }

    onSubmit() {
        if (this.regionForm.invalid) {
            this.regionForm.markAllAsTouched();
            return;
        }

        this.saving = true;
        this.error = '';
        this.cdr.detectChanges();

        const formValue = this.regionForm.value;

        if (this.isEditMode && this.regionId) {
            const updateData: UpdateRegionDto = {
                code: formValue.code,
                nom: formValue.nom
            };


            this.regionService.updateRegion(this.regionId, updateData).subscribe({
                next: () => {
                    this.saving = false;
                    this.notificationService.success('RÃ©gion modifiÃ©e avec succÃ¨s');
                    setTimeout(() => {
                        this.router.navigate(['/regions']);
                    }, 1000);
                },
                error: (err) => {
                    this.error = err.error?.message || 'Impossible de modifier la rÃ©gion.';
                    this.notificationService.error(this.error);
                    this.saving = false;
                    this.cdr.detectChanges();
                }
            });
        } else {
            const createData: CreateRegionDto = {
                code: formValue.code,
                nom: formValue.nom
            };


            this.regionService.createRegion(createData).subscribe({
                next: () => {
                    this.saving = false;
                    this.notificationService.success('RÃ©gion crÃ©Ã©e avec succÃ¨s');
                    setTimeout(() => {
                        this.router.navigate(['/regions']);
                    }, 1000);
                },
                error: (err) => {
                    this.error = err.error?.message || 'Impossible de crÃ©er la rÃ©gion.';
                    this.notificationService.error(this.error);
                    this.saving = false;
                    this.cdr.detectChanges();
                }
            });
        }
    }

    cancel() {
        this.router.navigate(['/regions']);
    }

    get f() {
        return this.regionForm.controls;
    }
}

