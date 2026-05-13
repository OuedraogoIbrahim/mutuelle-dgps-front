import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ConfigurationService } from '../../services/configuration.service';
import { Configuration, UpdateConfigurationDto } from '../../models/configuration.models';
import { SuccessModalComponent } from '../../components/success-modal/success-modal.component';

@Component({
    selector: 'app-configuration',
    templateUrl: './configuration.html',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, SuccessModalComponent]
})
export class ConfigurationComponent implements OnInit {
    configForm: FormGroup;
    loading = signal(false);
    saving = signal(false);
    showSuccessModal = signal(false);
    successMessage = signal('');
    error = signal('');

    private fb = inject(FormBuilder);
    private configService = inject(ConfigurationService);

    constructor() {
        this.configForm = this.fb.group({
            nomApplication: [''],
            email: ['', Validators.email],
            telephone: [''],
            twitter: [''],
            linkedin: [''],
            facebook: [''],
            adresse: [''],
            delaiValiditeActualite: ['', [Validators.min(1), Validators.max(365)]]
        });
    }

    ngOnInit() {
        this.loadConfiguration();
    }

    loadConfiguration() {
        this.loading.set(true);
        this.error.set('');

        this.configService.getConfiguration().subscribe({
            next: (config) => {
                this.configForm.patchValue({
                    nomApplication: config.nomApplication || '',
                    email: config.email || '',
                    telephone: config.telephone || '',
                    twitter: config.twitter || '',
                    linkedin: config.linkedin || '',
                    facebook: config.facebook || '',
                    adresse: config.adresse || '',
                    delaiValiditeActualite: config.delaiValiditeActualite || ''
                });
                this.loading.set(false);
            },
            error: (err) => {
                this.error.set(err.error?.message || 'Impossible de charger la configuration.');
                this.loading.set(false);
            }
        });
    }

    onSubmit() {
        if (this.configForm.invalid) {
            this.configForm.markAllAsTouched();
            return;
        }

        this.saving.set(true);
        this.error.set('');

        const formValue = this.configForm.value;
        const updateData: UpdateConfigurationDto = {
            nomApplication: formValue.nomApplication,
            email: formValue.email,
            telephone: formValue.telephone,
            twitter: formValue.twitter || '',
            linkedin: formValue.linkedin || '',
            facebook: formValue.facebook || '',
            adresse: formValue.adresse,
            delaiValiditeActualite: formValue.delaiValiditeActualite ? parseInt(formValue.delaiValiditeActualite) : undefined
        };


        this.configService.updateConfiguration(updateData).subscribe({
            next: () => {
                this.saving.set(false);
                this.successMessage.set('Configuration mise Ã  jour avec succÃ¨s');
                this.showSuccessModal.set(true);
            },
            error: (err) => {
                this.error.set(err.error?.message || 'Impossible de mettre Ã  jour la configuration.');
                this.saving.set(false);
            }
        });
    }

    closeSuccessModal() {
        this.showSuccessModal.set(false);
    }

    get f() {
        return this.configForm.controls;
    }
}

