import { Component, OnInit, AfterViewInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { createIcons, icons } from 'lucide';
import { MutuelleAgreeeService } from '../../services/mutuelle-agreee.service';
import { MutuelleAgreee, TYPE_MUTUELLE_LABELS, SOURCE_LABELS } from '../../models/mutuelle-agreee.models';

@Component({
    selector: 'app-rims-list',
    standalone: true,
    imports: [CommonModule, RouterModule],
    templateUrl: './rims-list.html',
    styleUrl: './rims-list.css'
})
export class RimsListComponent implements OnInit, AfterViewInit {
    private mutuelleService = inject(MutuelleAgreeeService);
    private router = inject(Router);

    mutuelles = signal<MutuelleAgreee[]>([]);
    loading = signal(true);
    error = signal<string | null>(null);

    // Pagination
    currentPage = signal(0);
    totalPages = signal(0);
    totalItems = signal(0);
    pageSize = 10;

    typeMutuelleLabels = TYPE_MUTUELLE_LABELS;
    sourceLabels = SOURCE_LABELS;
    
    // Expose Math for template
    Math = Math;

    ngOnInit() {
        this.loadMutuelles();
    }

    ngAfterViewInit() {
        createIcons({ icons });
    }

    loadMutuelles() {
        this.loading.set(true);
        this.error.set(null);


        this.mutuelleService.getMutuellesAgreees(this.currentPage(), this.pageSize).subscribe({
            next: (response) => {
                console.log('ðŸ“Š Statistiques:', {
                    total: response.totalItems,
                    page: response.currentPage + 1,
                    totalPages: response.totalPages,
                    items: response.data.length
                });

                this.mutuelles.set(response.data);
                this.currentPage.set(response.currentPage);
                this.totalPages.set(response.totalPages);
                this.totalItems.set(response.totalItems);
                this.loading.set(false);
                setTimeout(() => createIcons({ icons }), 50);
            },
            error: (err) => {
                console.error('DÃ©tails erreur:', {
                    status: err.status,
                    message: err.message,
                    error: err.error
                });
                this.error.set('Erreur lors du chargement des mutuelles agrÃ©Ã©es');
                this.loading.set(false);
            }
        });
    }

    goToPage(page: number) {
        if (page >= 0 && page < this.totalPages()) {
            this.currentPage.set(page);
            this.loadMutuelles();
        }
    }

    getPages(): number[] {
        const total = this.totalPages();
        const current = this.currentPage();
        const delta = 2;
        const pages: number[] = [];

        const rangeStart = Math.max(0, current - delta);
        const rangeEnd = Math.min(total - 1, current + delta);

        for (let i = rangeStart; i <= rangeEnd; i++) {
            pages.push(i);
        }

        return pages;
    }

    voirDetails(mutuelle: MutuelleAgreee) {
        this.router.navigate(['/rims', mutuelle.id], {
            state: { mutuelle }
        });
    }

    getTypeLabel(type: string): string {
        return this.typeMutuelleLabels[type as keyof typeof this.typeMutuelleLabels] || type;
    }

    getSourceLabel(source: string): string {
        return this.sourceLabels[source as keyof typeof this.sourceLabels] || source;
    }

    formatDate(date: string): string {
        return new Date(date).toLocaleDateString('fr-FR');
    }
}

