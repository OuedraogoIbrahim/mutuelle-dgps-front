import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { NotificationService } from 'ui-kit';
import { StructureAccompagnementService } from '../../services/structure-accompagnement.service';
import { StructureAccompagnement } from '../../models/structure-accompagnement.models';

@Component({
    selector: 'app-structure-accompagnement-details',
    templateUrl: './structure-accompagnement-details.html',
    standalone: true,
    imports: [CommonModule, RouterLink]
})
export class StructureAccompagnementDetailsComponent implements OnInit {
    structure: StructureAccompagnement | null = null;
    loading = false;
    error = '';
    showToggleModal = false;

    private structureService = inject(StructureAccompagnementService);
    private router = inject(Router);
    private route = inject(ActivatedRoute);
    private cdr = inject(ChangeDetectorRef);
    private notificationService = inject(NotificationService);

    ngOnInit() {
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.loadStructure(id);
        }
    }

    loadStructure(id: string) {
        this.loading = true;
        this.error = '';

        this.structureService.getStructureById(id).subscribe({
            next: (structure) => {
                this.structure = structure;
                this.loading = false;
                this.cdr.detectChanges();
            },
            error: (err) => {
                this.error = err.error?.message || 'Impossible de charger la structure.';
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
        if (!this.structure) return;

        this.structureService.toggleStatut(this.structure.id).subscribe({
            next: (updated) => {
                this.structure = updated;
                this.closeToggleModal();
                const newStatut = updated.statut === 'ACTIVE' ? 'activÃ©e' : 'dÃ©sactivÃ©e';
                this.notificationService.success(`Structure ${newStatut} avec succÃ¨s`);
                this.cdr.detectChanges();
            },
            error: (err: any) => {
                this.closeToggleModal();
                this.notificationService.error('Impossible de changer le statut de la structure.');
                this.cdr.detectChanges();
            }
        });
    }

    editStructure() {
        if (this.structure?.id) {
            this.router.navigate(['/structures-accompagnement', this.structure.id, 'edit']);
        }
    }
}

