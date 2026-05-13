import { Component, OnInit, AfterViewInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { createIcons, icons } from 'lucide';
import { ValidateurAgrementService } from '../../services/validateur-agrement.service';
import { DemandeAgrement } from '../../models/demande-agrement.models';

@Component({
    selector: 'app-validation-demandes-list',
    standalone: true,
    imports: [CommonModule, RouterModule, FormsModule],
    templateUrl: './validation-demandes-list.html',
    styleUrl: './validation-demandes-list.css'
})
export class ValidationDemandesListComponent implements OnInit, AfterViewInit {
    private validateurService = inject(ValidateurAgrementService);

    demandes = signal<DemandeAgrement[]>([]);
    loading = signal(true);
    error = signal<string | null>(null);

    // Pagination
    currentPage = signal(0);
    totalPages = signal(0);
    totalItems = signal(0);
    pageSize = signal(10);

    // Filters
    searchQuery = '';

    ngOnInit() {
        this.loadDemandes();
    }

    ngAfterViewInit() {
        createIcons({ icons });
    }

    loadDemandes() {
        this.loading.set(true);
        this.error.set(null);

        this.validateurService.getDemandesApprouvees(
            this.currentPage(),
            this.pageSize(),
            'dateSoumission',
            'desc'
        ).subscribe({
            next: (response) => {
                this.demandes.set(response.data);
                this.totalPages.set(response.totalPages);
                this.totalItems.set(response.totalItems);
                this.loading.set(false);

                setTimeout(() => createIcons({ icons }), 50);
            },
            error: (err) => {
                const errorMessage = err.error?.message || 'Erreur lors du chargement des demandes';
                this.error.set(errorMessage);
                this.loading.set(false);
            }
        });
    }

    appliquerFiltres() {
        this.currentPage.set(0);
        this.loadDemandes();
    }

    reinitialiserFiltres() {
        this.searchQuery = '';
        this.currentPage.set(0);
        this.loadDemandes();
    }

    goToPage(page: number) {
        if (page >= 0 && page < this.totalPages()) {
            this.currentPage.set(page);
            this.loadDemandes();
        }
    }

    getTypeLabel(type: string | undefined): string {
        if (!type) return '-';
        const labels: Record<string, string> = {
            'COMMUNAUTAIRE': 'Communautaire',
            'PROFESSIONNELLE': 'Professionnelle',
            'INTERPROFESSIONNELLE': 'Interprofessionnelle'
        };
        return labels[type] || type;
    }

    getPages(): number[] {
        const pages: number[] = [];
        const total = this.totalPages();
        const current = this.currentPage();

        let start = Math.max(0, current - 2);
        let end = Math.min(total - 1, current + 2);

        if (end - start < 4) {
            if (start === 0) end = Math.min(total - 1, 4);
            else start = Math.max(0, total - 5);
        }

        for (let i = start; i <= end; i++) {
            pages.push(i);
        }
        return pages;
    }
}

