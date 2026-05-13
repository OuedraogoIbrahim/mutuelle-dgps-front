import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { TypeCentreSanteService } from '../../../../../core/src/public-api';
import { NotificationService } from 'ui-kit';

@Component({
    selector: 'app-type-centre-sante-form',
    templateUrl: './type-centre-sante-form.html',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink]
})
export class TypeCentreSanteFormComponent implements OnInit {
    formData: any = {
        code: '',
        libelle: '',
        description: '',
        niveauPyramide: 'PRIMAIRE',
        active: true
    };

    isEditMode = false;
    typeId: string | null = null;
    loading = false;

    niveauOptions = [
        { value: 'PRIMAIRE', label: 'Primaire', description: 'CSPS, Dispensaires' },
        { value: 'SECONDAIRE', label: 'Secondaire', description: 'CMA, HÃ´pitaux de district' },
        { value: 'TERTIAIRE', label: 'Tertiaire', description: 'CHU, CHR' }
    ];

    private typeService = inject(TypeCentreSanteService);
    private notificationService = inject(NotificationService);
    private router = inject(Router);
    private route = inject(ActivatedRoute);

    ngOnInit() {
        this.typeId = this.route.snapshot.paramMap.get('id');
        if (this.typeId) {
            this.isEditMode = true;
            this.loadType();
        }
    }

    loadType() {
        if (!this.typeId) return;

        this.loading = true;
        this.typeService.getById(this.typeId).subscribe({
            next: (data: any) => {
                this.formData = {
                    code: data.code,
                    libelle: data.libelle,
                    description: data.description || '',
                    niveauPyramide: data.niveauPyramide,
                    active: data.active
                };
                this.loading = false;
            },
            error: (err: any) => {
                this.notificationService.error('Erreur lors du chargement du type de centre');
                this.loading = false;
                this.router.navigate(['/types-centres-sante']);
            }
        });
    }

    save() {
        if (!this.formData.code || !this.formData.libelle || !this.formData.niveauPyramide) {
            this.notificationService.error('Veuillez remplir tous les champs requis');
            return;
        }

        this.loading = true;

        if (this.isEditMode && this.typeId) {
            this.typeService.update(this.typeId, this.formData).subscribe({
                next: () => {
                    this.notificationService.success('Type de centre modifiÃ© avec succÃ¨s');
                    this.router.navigate(['/types-centres-sante']);
                },
                error: (err: any) => {
                    this.notificationService.error('Erreur lors de la modification');
                    this.loading = false;
                }
            });
        } else {
            this.typeService.create(this.formData).subscribe({
                next: () => {
                    this.notificationService.success('Type de centre crÃ©Ã© avec succÃ¨s');
                    this.router.navigate(['/types-centres-sante']);
                },
                error: (err: any) => {
                    this.notificationService.error('Erreur lors de la crÃ©ation');
                    this.loading = false;
                }
            });
        }
    }

    cancel() {
        this.router.navigate(['/types-centres-sante']);
    }
}

