import { Component, OnInit, inject, signal, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { CentreSanteService, CentreSanteMutuelle, TYPE_CENTRE_SANTE_LABELS, STATUT_CENTRE_SANTE_LABELS } from '../../services/centre-sante.service';
import { createIcons, icons } from 'lucide';

@Component({
    selector: 'app-centre-sante-detail',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './centre-sante-detail.html'
})
export class CentreSanteDetailComponent implements OnInit, AfterViewInit {
    private centreSanteService = inject(CentreSanteService);
    private router = inject(Router);
    private route = inject(ActivatedRoute);

    centre = signal<CentreSanteMutuelle | null>(null);
    loading = signal(true);
    error = signal('');

    typeCentreSanteLabels = TYPE_CENTRE_SANTE_LABELS;
    statutCentreSanteLabels = STATUT_CENTRE_SANTE_LABELS;

    centreId: string = '';

    ngOnInit() {
        this.centreId = this.route.snapshot.params['id'];
        this.loadCentre();
    }

    ngAfterViewInit() {
        createIcons({ icons });
    }

    loadCentre() {
        this.loading.set(true);
        this.error.set('');

        this.centreSanteService.getCentreSanteById(this.centreId).subscribe({
            next: (data) => {
                this.centre.set(data);
                this.loading.set(false);
                setTimeout(() => createIcons({ icons }), 0);
            },
            error: (err) => {
                this.error.set('Erreur lors du chargement du centre de santé');
                this.loading.set(false);
            }
        });
    }

    goBack() {
        this.router.navigate(['/centres-sante']);
    }

    editCentre() {
        this.router.navigate(['/centres-sante', this.centreId, 'edit']);
    }
}
