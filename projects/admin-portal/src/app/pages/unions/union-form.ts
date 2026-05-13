import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { UnionService } from '../../services/union.service';
import { Union, CreateUnionDto, UpdateUnionDto, Region, FederationSummary } from '../../models/union.models';
import { NotificationService } from 'ui-kit';

@Component({
    selector: 'app-union-form',
    templateUrl: './union-form.html',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterLink]
})
export class UnionFormComponent implements OnInit {
    unionForm: FormGroup;
    regions: Region[] = [];
    federations: FederationSummary[] = [];
    loading = false;
    saving = false;
    error = '';
    isEditMode = false;
    unionId: string | null = null;

    private fb = inject(FormBuilder);
    private unionService = inject(UnionService);
    private router = inject(Router);
    private route = inject(ActivatedRoute);
    private cdr = inject(ChangeDetectorRef);
    private notificationService = inject(NotificationService);

    constructor() {
        this.unionForm = this.fb.group({
            code: ['', Validators.required],
            intitule: ['', Validators.required],
            abreviation: [''],
            regionId: ['', Validators.required],
            federationId: [''],
            telephone: [''],
            email: ['', Validators.email],
            adresse: [''],
            description: [''],
            // âœ… Champs d'agrÃ©ment - optionnels par dÃ©faut (pas de validation avant de les remplir)
            numeroImmatriculation: [''],
            numeroArrete: ['']
        });
    }

    ngOnInit() {
        this.loadRegions();
        this.loadFederations();
        
        // âœ… Ã‰coute les changements sur les champs d'agrÃ©ment
        // Si l'un des deux est rempli, l'autre devient REQUIRED
        this.unionForm.get('numeroImmatriculation')?.valueChanges.subscribe((value) => {
            this.updateAgrementValidation();
        });
        
        this.unionForm.get('numeroArrete')?.valueChanges.subscribe((value) => {
            this.updateAgrementValidation();
        });
        
        this.unionId = this.route.snapshot.paramMap.get('id');
        if (this.unionId && this.unionId !== 'new') {
            this.isEditMode = true;
            this.loadUnion(this.unionId);
        }
    }

    // âœ… Logique : si un champ d'agrÃ©ment est rempli, l'autre devient REQUIRED
    private updateAgrementValidation() {
        const numeroImmatriculation = this.unionForm.get('numeroImmatriculation');
        const numeroArrete = this.unionForm.get('numeroArrete');
        
        const hasImmatriculation = numeroImmatriculation?.value?.trim();
        const hasArrete = numeroArrete?.value?.trim();
        
        if (hasImmatriculation || hasArrete) {
            // âœ… Si l'un est rempli, les deux deviennent REQUIRED
            numeroImmatriculation?.setValidators([Validators.required]);
            numeroArrete?.setValidators([Validators.required]);
        } else {
            // âœ… Si aucun n'est rempli, pas de validation
            numeroImmatriculation?.clearValidators();
            numeroArrete?.clearValidators();
        }
        
        numeroImmatriculation?.updateValueAndValidity({ emitEvent: false });
        numeroArrete?.updateValueAndValidity({ emitEvent: false });
    }

    loadRegions() {
        this.unionService.getAllRegions().subscribe({
            next: (regions) => {
                this.regions = regions;
                this.cdr.detectChanges();
            },
            error: (err) => {
                this.error = 'Impossible de charger les rÃ©gions.';
                this.cdr.detectChanges();
            }
        });
    }

    loadFederations() {
        this.unionService.getAllFederations().subscribe({
            next: (federations) => {
                this.federations = federations;
                this.cdr.detectChanges();
            },
            error: (err) => {
                this.error = 'Impossible de charger les fÃ©dÃ©rations.';
                this.cdr.detectChanges();
            }
        });
    }

    loadUnion(id: string) {
        this.loading = true;
        this.unionService.getUnionById(id).subscribe({
            next: (union) => {
                this.unionForm.patchValue({
                    code: union.code,
                    intitule: union.intitule,
                    abreviation: union.abreviation || '',
                    regionId: union.regionId,
                    federationId: union.federationId || '',
                    telephone: union.telephone || '',
                    email: union.email || '',
                    adresse: union.adresse || '',
                    description: union.description || '',
                    numeroImmatriculation: union.numeroImmatriculation || '',
                    numeroArrete: union.numeroArrete || ''
                });

                // âœ… Appliquer la validation d'agrÃ©ment selon les champs remplis
                this.updateAgrementValidation();

                this.loading = false;
                this.cdr.detectChanges();
            },
            error: (err) => {
                this.error = err.error?.message || 'Impossible de charger l\'union.';
                this.loading = false;
                this.cdr.detectChanges();
            }
        });
    }

    onSubmit() {
        if (this.unionForm.invalid) {
            this.unionForm.markAllAsTouched();
            return;
        }

        this.saving = true;
        this.error = '';
        this.cdr.detectChanges();

        const formValue = this.unionForm.value;
        
        // âœ… DÃ©terminer si agrÃ©Ã© : vrai si les deux numÃ©ros sont remplis
        const isAgree = formValue.numeroImmatriculation?.trim() && formValue.numeroArrete?.trim();

        if (this.isEditMode && this.unionId) {
            const updateData: UpdateUnionDto = {
                intitule: formValue.intitule,
                abreviation: formValue.abreviation || undefined,
                regionId: formValue.regionId,
                federationId: formValue.federationId || undefined,
                telephone: formValue.telephone || undefined,
                email: formValue.email || undefined,
                adresse: formValue.adresse || undefined,
                description: formValue.description || undefined,
                estAgree: isAgree,
                numeroImmatriculation: isAgree ? formValue.numeroImmatriculation : undefined,
                numeroArrete: isAgree ? formValue.numeroArrete : undefined
            };


            this.unionService.updateUnion(this.unionId, updateData).subscribe({
                next: () => {
                    this.saving = false;
                    this.notificationService.success('Union modifiÃ©e avec succÃ¨s');
                    setTimeout(() => {
                        this.router.navigate(['/unions']);
                    }, 1000);
                },
                error: (err) => {
                    this.error = err.error?.message || 'Impossible de modifier l\'union.';
                    this.notificationService.error(this.error);
                    this.saving = false;
                    this.cdr.detectChanges();
                }
            });
        } else {
            const createData: CreateUnionDto = {
                code: formValue.code,
                intitule: formValue.intitule,
                abreviation: formValue.abreviation || undefined,
                regionId: formValue.regionId,
                federationId: formValue.federationId || undefined,
                telephone: formValue.telephone || undefined,
                email: formValue.email || undefined,
                adresse: formValue.adresse || undefined,
                description: formValue.description || undefined,
                estAgree: isAgree,
                numeroImmatriculation: isAgree ? formValue.numeroImmatriculation : undefined,
                numeroArrete: isAgree ? formValue.numeroArrete : undefined
            };


            this.unionService.createUnion(createData).subscribe({
                next: () => {
                    this.saving = false;
                    this.notificationService.success('Union crÃ©Ã©e avec succÃ¨s');
                    setTimeout(() => {
                        this.router.navigate(['/unions']);
                    }, 1000);
                },
                error: (err) => {
                    this.error = err.error?.message || 'Impossible de crÃ©er l\'union.';
                    this.notificationService.error(this.error);
                    this.saving = false;
                    this.cdr.detectChanges();
                }
            });
        }
    }

    cancel() {
        this.router.navigate(['/unions']);
    }

    get f() {
        return this.unionForm.controls;
    }
}

