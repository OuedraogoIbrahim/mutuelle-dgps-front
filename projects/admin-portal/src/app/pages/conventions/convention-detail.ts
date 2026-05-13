import { Component, inject, OnInit, AfterViewInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ConventionService } from '../../services/convention.service';
import { Convention } from '../../models/convention.models';
import { NotificationService } from 'ui-kit';
import { createIcons, icons } from 'lucide';

@Component({
    selector: 'app-convention-detail',
    standalone: true,
    imports: [CommonModule, RouterModule],
    templateUrl: './convention-detail.html',
})
export class ConventionDetail implements OnInit, AfterViewInit {
    private conventionService = inject(ConventionService);
    private route = inject(ActivatedRoute);
    private router = inject(Router);
    private notificationService = inject(NotificationService);

    // Signaux pour gÃ©rer l'Ã©tat
    convention = signal<Convention | null>(null);
    isLoading = signal(true);
    isDownloading = signal(false);
    errorMessage = signal<string | null>(null);
    conventionId = signal<string>('');

    ngOnInit(): void {
        this.route.params.subscribe((params) => {
            this.conventionId.set(params['id']);
            this.loadConvention();
        });
    }

    ngAfterViewInit(): void {
        setTimeout(() => createIcons({ icons }), 100);
    }

    /**
     * Charge les dÃ©tails de la convention
     */
    loadConvention(): void {
        this.isLoading.set(true);
        this.errorMessage.set(null);

        
        this.conventionService.getConventionById(this.conventionId()).subscribe({
            next: (data) => {
                this.convention.set(data);
                this.isLoading.set(false);
                setTimeout(() => createIcons({ icons }), 100);
            },
            error: (error) => {
                this.errorMessage.set(
                    error.error?.message || 'Erreur lors du chargement de la convention'
                );
                this.isLoading.set(false);
                this.notificationService.error('Erreur lors du chargement de la convention');
            },
        });
    }

    /**
     * Retourne Ã  la liste
     */
    goBack(): void {
        this.router.navigate(['/conventions']);
    }

    /**
     * TÃ©lÃ©charge le document de la convention
     */
    downloadDocument(): void {
        const conv = this.convention();
        if (!conv || !conv.fichierConvention) {
            setTimeout(() => {
                this.notificationService.warning('Aucun document disponible pour cette convention');
            });
            return;
        }

        this.isDownloading.set(true);
        const filename = conv.fichierConvention;

        this.conventionService.downloadDocument(this.conventionId()).subscribe({
            next: (blob) => {
                const url = window.URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = filename;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                window.URL.revokeObjectURL(url);
                
                this.isDownloading.set(false);
                setTimeout(() => {
                    this.notificationService.success('Document tÃ©lÃ©chargÃ© avec succÃ¨s');
                });
            },
            error: (error) => {
                this.isDownloading.set(false);
                const errorMessage = error.error?.error || 'Erreur lors du tÃ©lÃ©chargement du document';
                setTimeout(() => {
                    this.notificationService.error(errorMessage);
                });
            },
        });
    }

    /**
     * Formatte une date au format local
     */
    formatDate(date: string): string {
        if (!date) return 'â€”';
        const d = new Date(date);
        return d.toLocaleDateString('fr-FR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    }

    /**
     * Formatte une date et heure au format local
     */
    formatDateTime(date: string): string {
        if (!date) return 'â€”';
        const d = new Date(date);
        return d.toLocaleDateString('fr-FR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    }

    /**
     * Formatte un nombre avec 2 dÃ©cimales
     */
    formatPercentage(value: number): string {
        return value.toFixed(1);
    }

    /**
     * Retourne le texte du statut d'une convention
     */
    getStatusText(estActif: boolean): string {
        return estActif ? 'Actif' : 'Inactif';
    }

    /**
     * Retourne la classe CSS pour le statut d'une convention
     */
    getStatusClass(estActif: boolean): string {
        return estActif
            ? 'bg-success/10 text-success'
            : 'bg-slate-100 text-slate-600';
    }
}

