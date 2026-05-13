import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { CentreSanteService } from '../../services/centre-sante.service';
import { CentreSante, TYPE_CENTRE_SANTE_LABELS, STATUT_CENTRE_SANTE_LABELS } from '../../models/centre-sante.models';

@Component({
    selector: 'app-centre-sante-details',
    templateUrl: './centre-sante-details.html',
    standalone: true,
    imports: [CommonModule]
})
export class CentreSanteDetailsComponent implements OnInit {
    centre = signal<CentreSante | null>(null);
    loading = signal(false);
    error = signal('');
    showDeleteModal = signal(false);

    readonly typeCentreLabels = TYPE_CENTRE_SANTE_LABELS;
    readonly statutCentreLabels = STATUT_CENTRE_SANTE_LABELS;

    private centreSanteService = inject(CentreSanteService);
    private router = inject(Router);
    private route = inject(ActivatedRoute);

    ngOnInit() {
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.loadCentre(id);
        }
    }

    loadCentre(id: string) {
        this.loading.set(true);
        this.error.set('');

        this.centreSanteService.getCentreSanteById(id).subscribe({
            next: (centre) => {
                this.centre.set(centre);
                this.loading.set(false);
            },
            error: (err: any) => {
                this.error.set(err.error?.message || 'Impossible de charger le centre');
                this.loading.set(false);
            }
        });
    }

    editCentre() {
        if (this.centre()) {
            this.router.navigate(['/centres-sante', this.centre()!.id, 'edit']);
        }
    }

    openDeleteModal() {
        this.showDeleteModal.set(true);
    }

    confirmDelete() {
        if (!this.centre()) return;

        this.centreSanteService.deleteCentreSante(this.centre()!.id).subscribe({
            next: () => {
                this.router.navigate(['/centres-sante']);
            },
            error: (err: any) => {
                this.error.set(err.error?.message || 'Erreur lors de la suppression');
                this.showDeleteModal.set(false);
            }
        });
    }

    cancelDelete() {
        this.showDeleteModal.set(false);
    }

    goBack() {
        this.router.navigate(['/centres-sante']);
    }
}

