import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { ConventionService, MutuelleService, CentreSanteService, Mutuelle, CentreSante } from '../../../../../core/src/public-api';
import { NotificationService } from 'ui-kit';

@Component({
    selector: 'app-convention-form',
    templateUrl: './convention-form.html',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink]
})
export class ConventionFormComponent implements OnInit {
    formData: any = {
        numero: '',
        mutuelleId: '',
        centreSanteId: '',
        dateDebut: '',
        tauxCouverture: 80,
        plafondAnnuel: null,
        delaiContractuel: null,
        description: '',
        active: true
    };

    isEditMode = false;
    conventionId: string | null = null;
    loading = false;
    mutuelles: Mutuelle[] = [];
    centresSante: CentreSante[] = [];

    private conventionService = inject(ConventionService);
    private mutuelleService = inject(MutuelleService);
    private centreSanteService = inject(CentreSanteService);
    private notificationService = inject(NotificationService);
    private router = inject(Router);
    private route = inject(ActivatedRoute);

    ngOnInit() {
        this.loadMutuelles();
        this.loadCentresSante();
        this.conventionId = this.route.snapshot.paramMap.get('id');
        if (this.conventionId) {
            this.isEditMode = true;
            this.loadConvention();
        } else {
            // Set default date for new convention
            const today = new Date();
            this.formData.dateDebut = this.formatDate(today);
        }
    }

    loadMutuelles() {
        this.mutuelleService.getAll().subscribe({
            next: (data: Mutuelle[]) => {
                this.mutuelles = data;
            },
            error: (err: any) => {
                this.notificationService.error('Erreur lors du chargement des mutuelles');
            }
        });
    }

    loadCentresSante() {
        this.centreSanteService.getAll().subscribe({
            next: (data: CentreSante[]) => {
                this.centresSante = data;
            },
            error: (err: any) => {
                this.notificationService.error('Erreur lors du chargement des centres de santÃ©');
            }
        });
    }

    loadConvention() {
        if (!this.conventionId) return;

        this.loading = true;
        this.conventionService.getById(this.conventionId).subscribe({
            next: (data: any) => {
                this.formData = {
                    numero: data.numero,
                    mutuelleId: data.mutuelle?.id || '',
                    centreSanteId: data.centreSante?.id || '',
                    dateDebut: this.formatDate(new Date(data.dateDebut)),
                    tauxCouverture: data.tauxCouverture,
                    plafondAnnuel: data.plafondAnnuel,
                    delaiContractuel: data.delaiContractuel || null,
                    description: data.description || '',
                    active: data.active
                };
                this.loading = false;
            },
            error: (err: any) => {
                this.notificationService.error('Erreur lors du chargement de la convention');
                this.loading = false;
                this.router.navigate(['/conventions']);
            }
        });
    }

    formatDate(date: Date): string {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    save() {
        if (!this.formData.numero || !this.formData.mutuelleId || !this.formData.centreSanteId ||
            !this.formData.dateDebut) {
            this.notificationService.error('Veuillez remplir tous les champs requis');
            return;
        }

        // Validate taux
        if (this.formData.tauxCouverture < 0 || this.formData.tauxCouverture > 100) {
            this.notificationService.error('Le taux de couverture doit Ãªtre entre 0 et 100%');
            return;
        }

        this.loading = true;

        if (this.isEditMode && this.conventionId) {
            this.conventionService.update(this.conventionId, this.formData).subscribe({
                next: () => {
                    this.notificationService.success('Convention modifiÃ©e avec succÃ¨s');
                    this.router.navigate(['/conventions']);
                },
                error: (err: any) => {
                    this.notificationService.error('Erreur lors de la modification');
                    this.loading = false;
                }
            });
        } else {
            this.conventionService.create(this.formData).subscribe({
                next: () => {
                    this.notificationService.success('Convention crÃ©Ã©e avec succÃ¨s');
                    this.router.navigate(['/conventions']);
                },
                error: (err: any) => {
                    this.notificationService.error('Erreur lors de la crÃ©ation');
                    this.loading = false;
                }
            });
        }
    }

    cancel() {
        this.router.navigate(['/conventions']);
    }
}

