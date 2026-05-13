import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { PrestationService, TypeSoinService, TypeSoin } from '../../../../../core/src/public-api';
import { NotificationService } from 'ui-kit';

@Component({
    selector: 'app-prestation-form',
    templateUrl: './prestation-form.html',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink]
})
export class PrestationFormComponent implements OnInit {
    formData: any = {
        code: '',
        libelle: '',
        description: '',
        categorie: 'CONSULTATION',
        typeSoinId: '',
        prixUnitaire: 0,
        unite: 'ACTE',
        active: true
    };

    isEditMode = false;
    prestationId: string | null = null;
    loading = false;
    typesSoins: TypeSoin[] = [];

    categorieOptions = [
        { value: 'CONSULTATION', label: 'Consultation' },
        { value: 'HOSPITALISATION', label: 'Hospitalisation' },
        { value: 'PHARMACIE', label: 'Pharmacie' },
        { value: 'LABORATOIRE', label: 'Laboratoire' },
        { value: 'IMAGERIE', label: 'Imagerie' },
        { value: 'CHIRURGIE', label: 'Chirurgie' },
        { value: 'AUTRE', label: 'Autre' }
    ];

    uniteOptions = [
        { value: 'ACTE', label: 'Acte' },
        { value: 'JOUR', label: 'Jour' },
        { value: 'SEANCE', label: 'SÃ©ance' },
        { value: 'UNITE', label: 'UnitÃ©' }
    ];

    private prestationService = inject(PrestationService);
    private typeSoinService = inject(TypeSoinService);
    private notificationService = inject(NotificationService);
    private router = inject(Router);
    private route = inject(ActivatedRoute);

    ngOnInit() {
        this.loadTypesSoins();
        this.prestationId = this.route.snapshot.paramMap.get('id');
        if (this.prestationId) {
            this.isEditMode = true;
            this.loadPrestation();
        }
    }

    loadTypesSoins() {
        this.typeSoinService.getAll().subscribe({
            next: (data: TypeSoin[]) => {
                this.typesSoins = data;
            },
            error: (err: any) => {
                this.notificationService.error('Erreur lors du chargement des types de soins');
            }
        });
    }

    loadPrestation() {
        if (!this.prestationId) return;

        this.loading = true;
        this.prestationService.getById(this.prestationId).subscribe({
            next: (data: any) => {
                this.formData = {
                    code: data.code,
                    libelle: data.libelle,
                    description: data.description || '',
                    categorie: data.categorie,
                    typeSoinId: data.typeSoin?.id || '',
                    prixUnitaire: data.prixUnitaire,
                    unite: data.unite,
                    active: data.active
                };
                this.loading = false;
            },
            error: (err: any) => {
                this.notificationService.error('Erreur lors du chargement de la prestation');
                this.loading = false;
                this.router.navigate(['/prestations']);
            }
        });
    }

    save() {
        if (!this.formData.code || !this.formData.libelle || !this.formData.typeSoinId) {
            this.notificationService.error('Veuillez remplir tous les champs requis');
            return;
        }

        this.loading = true;

        if (this.isEditMode && this.prestationId) {
            this.prestationService.update(this.prestationId, this.formData).subscribe({
                next: () => {
                    this.notificationService.success('Prestation modifiÃ©e avec succÃ¨s');
                    this.router.navigate(['/prestations']);
                },
                error: (err: any) => {
                    this.notificationService.error('Erreur lors de la modification');
                    this.loading = false;
                }
            });
        } else {
            this.prestationService.create(this.formData).subscribe({
                next: () => {
                    this.notificationService.success('Prestation crÃ©Ã©e avec succÃ¨s');
                    this.router.navigate(['/prestations']);
                },
                error: (err: any) => {
                    this.notificationService.error('Erreur lors de la crÃ©ation');
                    this.loading = false;
                }
            });
        }
    }

    cancel() {
        this.router.navigate(['/prestations']);
    }
}

