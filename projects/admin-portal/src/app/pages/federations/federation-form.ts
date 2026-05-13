import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { FederationService } from '../../services/federation.service';
import { Federation, CreateFederationDto, UpdateFederationDto } from '../../models/federation.models';
import { NotificationService } from 'ui-kit';

@Component({
    selector: 'app-federation-form',
    templateUrl: './federation-form.html',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterLink]
})
export class FederationFormComponent implements OnInit {
    federationForm: FormGroup;
    loading = false;
    saving = false;
    error = '';
    isEditMode = false;
    federationId: string | null = null;

    private fb = inject(FormBuilder);
    private federationService = inject(FederationService);
    private router = inject(Router);
    private route = inject(ActivatedRoute);
    private cdr = inject(ChangeDetectorRef);
    private notificationService = inject(NotificationService);

    constructor() {
        this.federationForm = this.fb.group({
            code: ['', [Validators.required, Validators.maxLength(50)]],
            nom: ['', Validators.required],
            sigle: [''],
            adresse: [''],
            siege: [''],
            telephone: [''],
            email: ['', Validators.email],
            dateCreation: ['', Validators.required],
            description: [''],
            nomPresident: [''],
            prenomPresident: [''],
            telephonePresident: [''],
            estAgree: [false],
            numeroImmatriculation: [{ value: '', disabled: true }],
            numeroArrete: [{ value: '', disabled: true }]
        });
    }

    ngOnInit() {
        // Check if we're in edit mode
        this.federationId = this.route.snapshot.paramMap.get('id');
        if (this.federationId && this.federationId !== 'new') {
            this.isEditMode = true;
            this.loadFederation(this.federationId);
        } else {
            // Set default date to today for creation
            const today = new Date().toISOString().split('T')[0];
            this.federationForm.patchValue({ dateCreation: today });
        }

        // Listen to estAgree checkbox to enable/disable numero fields
        this.federationForm.get('estAgree')?.valueChanges.subscribe((isChecked) => {
            const numeroImmatriculation = this.federationForm.get('numeroImmatriculation');
            const numeroArrete = this.federationForm.get('numeroArrete');
            
            if (isChecked) {
                numeroImmatriculation?.enable();
                numeroArrete?.enable();
                // Add required validator when enabled
                numeroImmatriculation?.setValidators([Validators.required]);
                numeroArrete?.setValidators([Validators.required]);
            } else {
                numeroImmatriculation?.disable();
                numeroArrete?.disable();
                // Remove required validator when disabled
                numeroImmatriculation?.clearValidators();
                numeroArrete?.clearValidators();
            }
            
            // Update validators and validity
            numeroImmatriculation?.updateValueAndValidity({ emitEvent: false });
            numeroArrete?.updateValueAndValidity({ emitEvent: false });
        });
    }

    loadFederation(id: string) {
        this.loading = true;
        this.federationService.getFederationById(id).subscribe({
            next: (federation) => {
                // Convertir la date au format yyyy-MM-dd pour l'input HTML
                const dateCreation = federation.dateCreation?.split('T')[0] || federation.dateCreation;
                
                this.federationForm.patchValue({
                    code: federation.code,
                    nom: federation.nom,
                    sigle: federation.sigle || '',
                    adresse: federation.adresse || '',
                    siege: federation.siege || '',
                    telephone: federation.telephone || '',
                    email: federation.email || '',
                    dateCreation: dateCreation,
                    description: federation.description || '',
                    nomPresident: federation.nomPresident || '',
                    prenomPresident: federation.prenomPresident || '',
                    telephonePresident: federation.telephonePresident || '',
                    estAgree: federation.estAgree || false,
                    numeroImmatriculation: federation.numeroImmatriculation || '',
                    numeroArrete: federation.numeroArrete || ''
                });

                // Enable/disable numero fields based on estAgree
                if (federation.estAgree) {
                    this.federationForm.get('numeroImmatriculation')?.enable();
                    this.federationForm.get('numeroArrete')?.enable();
                }

                this.loading = false;
                this.cdr.detectChanges();
            },
            error: (err) => {
                this.error = err.error?.message || 'Impossible de charger la fÃ©dÃ©ration.';
                this.loading = false;
                this.cdr.detectChanges();
            }
        });
    }

    onSubmit() {
        if (this.federationForm.invalid) {
            this.federationForm.markAllAsTouched();
            return;
        }

        this.saving = true;
        this.error = '';
        this.cdr.detectChanges();

        const formValue = this.federationForm.value;

        if (this.isEditMode && this.federationId) {
            // Mode Ã©dition
            const updateData: UpdateFederationDto = {
                code: formValue.code,
                nom: formValue.nom,
                sigle: formValue.sigle || undefined,
                adresse: formValue.adresse || undefined,
                siege: formValue.siege || undefined,
                telephone: formValue.telephone || undefined,
                email: formValue.email || undefined,
                dateCreation: formValue.dateCreation,
                description: formValue.description || undefined,
                nomPresident: formValue.nomPresident || undefined,
                prenomPresident: formValue.prenomPresident || undefined,
                telephonePresident: formValue.telephonePresident || undefined,
                estAgree: formValue.estAgree || false,
                numeroImmatriculation: formValue.estAgree ? formValue.numeroImmatriculation : undefined,
                numeroArrete: formValue.estAgree ? formValue.numeroArrete : undefined
            };


            this.federationService.updateFederation(this.federationId, updateData).subscribe({
                next: () => {
                    this.saving = false;
                    this.notificationService.success('FÃ©dÃ©ration modifiÃ©e avec succÃ¨s');
                    setTimeout(() => {
                        this.router.navigate(['/federations']);
                    }, 1000);
                },
                error: (err) => {
                    this.error = err.error?.message || 'Impossible de modifier la fÃ©dÃ©ration.';
                    this.notificationService.error(this.error);
                    this.saving = false;
                    this.cdr.detectChanges();
                }
            });
        } else {
            // Mode crÃ©ation
            const createData: CreateFederationDto = {
                code: formValue.code,
                nom: formValue.nom,
                sigle: formValue.sigle || undefined,
                adresse: formValue.adresse || undefined,
                siege: formValue.siege || undefined,
                telephone: formValue.telephone || undefined,
                email: formValue.email || undefined,
                dateCreation: formValue.dateCreation,
                description: formValue.description || undefined,
                nomPresident: formValue.nomPresident || undefined,
                prenomPresident: formValue.prenomPresident || undefined,
                telephonePresident: formValue.telephonePresident || undefined,
                estAgree: formValue.estAgree || false,
                numeroImmatriculation: formValue.estAgree ? formValue.numeroImmatriculation : undefined,
                numeroArrete: formValue.estAgree ? formValue.numeroArrete : undefined
            };


            this.federationService.createFederation(createData).subscribe({
                next: () => {
                    this.saving = false;
                    this.notificationService.success('FÃ©dÃ©ration crÃ©Ã©e avec succÃ¨s');
                    setTimeout(() => {
                        this.router.navigate(['/federations']);
                    }, 1000);
                },
                error: (err) => {
                    this.error = err.error?.message || 'Impossible de crÃ©er la fÃ©dÃ©ration.';
                    this.notificationService.error(this.error);
                    this.saving = false;
                    this.cdr.detectChanges();
                }
            });
        }
    }

    cancel() {
        this.router.navigate(['/federations']);
    }

    get f() {
        return this.federationForm.controls;
    }
}

