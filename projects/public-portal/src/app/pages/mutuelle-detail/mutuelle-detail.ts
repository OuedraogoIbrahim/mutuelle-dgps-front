import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MutuelleService, MutuelleDetail } from '../../services/mutuelle.service';

@Component({
    selector: 'app-mutuelle-detail',
    standalone: true,
    imports: [CommonModule, RouterLink],
    templateUrl: './mutuelle-detail.html',
    styleUrl: './mutuelle-detail.css'
})
export class MutuelleDetailComponent implements OnInit {
    private mutuelleService = inject(MutuelleService);
    private route = inject(ActivatedRoute);

    mutuelle = signal<MutuelleDetail | null>(null);
    loading = signal(true);
    error = signal('');

    ngOnInit() {
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.loadMutuelles(id);
        }
    }

    loadMutuelles(id: string) {
        this.loading.set(true);
        this.error.set('');

        this.mutuelleService.getMutuelleDetail(id).subscribe({
            next: (response) => {
                if (response.success && response.data) {
                    this.mutuelle.set(response.data);
                } else {
                    this.error.set('Erreur lors du chargement des dÃ©tails');
                }
                this.loading.set(false);
            },
            error: (error) => {
                this.error.set('Impossible de charger les dÃ©tails. Veuillez rÃ©essayer.');
                this.loading.set(false);
            }
        });
    }
}

