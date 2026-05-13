import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { NotificationService } from 'ui-kit';
import { MutuelleService } from '../../services/mutuelle.service';
import { Mutuelle } from '../../models/mutuelle.models';

@Component({
    selector: 'app-mutuelle-details',
    templateUrl: './mutuelle-details.html',
    standalone: true,
    imports: [CommonModule, RouterLink]
})
export class MutuelleDetailsComponent implements OnInit {
    mutuelle: Mutuelle | null = null;
    loading = false;
    error = '';
    showToggleModal = false;

    private mutuelleService = inject(MutuelleService);
    private router = inject(Router);
    private route = inject(ActivatedRoute);
    private cdr = inject(ChangeDetectorRef);
    private notificationService = inject(NotificationService);

    ngOnInit() {
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.loadMutuelle(id);
        }
    }

    loadMutuelle(id: string) {
        this.loading = true;
        this.error = '';

        this.mutuelleService.getMutuelleById(id).subscribe({
            next: (mutuelle) => {
                this.mutuelle = mutuelle;
                this.loading = false;
                this.cdr.detectChanges();
            },
            error: (err) => {
                this.error = err.error?.message || 'Impossible de charger la mutuelle.';
                this.loading = false;
                this.cdr.detectChanges();
            }
        });
    }

    openToggleModal() {
        this.showToggleModal = true;
    }

    closeToggleModal() {
        this.showToggleModal = false;
    }

    confirmToggleStatut() {
        if (!this.mutuelle) return;

        this.mutuelleService.toggleStatut(this.mutuelle.id).subscribe({
            next: (updated) => {
                this.mutuelle = updated;
                this.closeToggleModal();
                const newStatut = updated.statut === 'ACTIVE' ? 'activÃ©e' : 'dÃ©sactivÃ©e';
                this.notificationService.success(`Mutuelle ${newStatut} avec succÃ¨s`);
                this.cdr.detectChanges();
            },
            error: (err: any) => {
                this.closeToggleModal();
                this.notificationService.error('Impossible de changer le statut de la mutuelle.');
                this.cdr.detectChanges();
            }
        });
    }

    editMutuelle() {
        if (this.mutuelle?.id) {
            this.router.navigate(['/mutuelles', this.mutuelle.id, 'edit']);
        }
    }

    getTypeLabel(type: string): string {
        switch (type) {
            case 'COMMUNAUTAIRE':
                return 'Communautaire';
            case 'PROFESSIONNELLE':
                return 'Professionnelle';
            case 'AUTRE':
                return 'Autre';
            default:
                return type;
        }
    }

    getTypeBadgeClass(type: string): string {
        switch (type) {
            case 'COMMUNAUTAIRE':
                return 'bg-green-100 text-green-800';
            case 'PROFESSIONNELLE':
                return 'bg-blue-100 text-blue-800';
            case 'AUTRE':
                return 'bg-gray-100 text-gray-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    }

    getCategorieLabel(categorie: string): string {
        switch (categorie) {
            case 'COMMUNAUTAIRE':
                return 'Communautaire';
            case 'PROFESSIONNELLE':
                return 'Professionnelle';
            default:
                return categorie;
        }
    }
}

