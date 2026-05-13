import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { CentreSanteService, CentreSante, TypeCentreSanteService, TypeCentreSante } from '../../../../../core/src/public-api';
import { NotificationService } from 'ui-kit';

@Component({
    selector: 'app-health-center-form',
    templateUrl: './health-center-form.html',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink]
})
export class HealthCenterFormComponent implements OnInit {
    formData: any = {
        code: '',
        nom: '',
        typeCentreSanteId: '',
        regionId: '',
        telephone: '',
        statut: 'ACTIF' as 'ACTIF' | 'INACTIF' | 'FERME'
    };

    types: TypeCentreSante[] = [];
    isEditMode = false;
    healthCenterId: string | null = null;
    loading = false;

    private centreSanteService = inject(CentreSanteService);
    private typeCentreSanteService = inject(TypeCentreSanteService);
    private notificationService = inject(NotificationService);
    private router = inject(Router);
    private route = inject(ActivatedRoute);

    ngOnInit() {
        this.loadTypes();
        this.healthCenterId = this.route.snapshot.paramMap.get('id');
        if (this.healthCenterId) {
            this.isEditMode = true;
            this.loadHealthCenter();
        }
    }

    loadTypes() {
        this.typeCentreSanteService.getAll().subscribe({
            next: (data: TypeCentreSante[]) => {
                this.types = data || [];
            },
            error: (err: any) => {
            }
        });
    }

    loadHealthCenter() {
        if (!this.healthCenterId) return;

        this.loading = true;
        this.centreSanteService.getById(this.healthCenterId).subscribe({
            next: (data: CentreSante | undefined) => {
                if (data) {
                    this.formData = {
                        code: data.code,
                        nom: data.nom,
                        typeCentreSanteId: data.typeCentreSanteId,
                        regionId: data.regionId || '',
                        telephone: data.telephone || '',
                        statut: data.statut
                    };
                }
                this.loading = false;
            },
            error: (err: any) => {
                this.notificationService.error('Erreur lors du chargement du centre de santÃ©');
                this.loading = false;
                this.router.navigate(['/health-centers']);
            }
        });
    }

    save() {
        if (!this.formData.code || !this.formData.nom) {
            this.notificationService.error('Veuillez remplir tous les champs requis');
            return;
        }

        this.loading = true;

        if (this.isEditMode && this.healthCenterId) {
            this.centreSanteService.update(this.healthCenterId, this.formData).subscribe({
                next: () => {
                    this.notificationService.success('Centre de santÃ© modifiÃ© avec succÃ¨s');
                    this.router.navigate(['/centres-sante']);
                },
                error: (err: any) => {
                    this.notificationService.error('Erreur lors de la modification du centre de santÃ©');
                    this.loading = false;
                }
            });
        } else {
            this.centreSanteService.create(this.formData).subscribe({
                next: () => {
                    this.notificationService.success('Centre de santÃ© crÃ©Ã© avec succÃ¨s');
                    this.router.navigate(['/centres-sante']);
                },
                error: (err: any) => {
                    this.notificationService.error('Erreur lors de la crÃ©ation du centre de santÃ©');
                    this.loading = false;
                }
            });
        }
    }

    cancel() {
        this.router.navigate(['/centres-sante']);
    }
}

