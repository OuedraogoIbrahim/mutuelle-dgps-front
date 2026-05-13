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
        const pages: number[] = [];
        const total = this.totalPages();
        const current = this.currentPage();
        
        if (total <= 7) {
            for (let i = 0; i < total; i++) {
                pages.push(i);
            }
        } else {
            if (current < 3) {
                for (let i = 0; i < 5; i++) pages.push(i);
                pages.push(-1);
                pages.push(total - 1);
            } else if (current > total - 4) {
                pages.push(0);
                pages.push(-1);
                for (let i = total - 5; i < total; i++) pages.push(i);
            } else {
                pages.push(0);
                pages.push(-1);
                for (let i = current - 1; i <= current + 1; i++) pages.push(i);
                pages.push(-1);
                pages.push(total - 1);
            }
        }
        return pages;
    }

    getTypeLabel(type: string): string {
        return this.typeMutuelleLabels[type as keyof typeof TYPE_MUTUELLE_LABELS] || type;
    }

    getSourceLabel(source: 'MUTUELLE' | 'DEMANDE_AGREMENT'): string {
        return this.sourceLabels[source];
    }

    voirDetails(mutuelle: MutuelleAgreee) {
        this.router.navigate(['/rims', mutuelle.id], { state: { mutuelle } });
    }

    formatDate(date: string): string {
        return new Date(date).toLocaleDateString('fr-FR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }
}

