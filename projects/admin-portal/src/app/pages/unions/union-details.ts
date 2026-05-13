import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { UnionService } from '../../services/union.service';
import { Union } from '../../models/union.models';
import { NotificationService } from 'ui-kit';

@Component({
    selector: 'app-union-details',
    templateUrl: './union-details.html',
    standalone: true,
    imports: [CommonModule, RouterLink]
})
export class UnionDetailsComponent implements OnInit {
    union: Union | null = null;
    loading = false;
    error = '';

    // Modals
    showDeleteModal = false;

    private unionService = inject(UnionService);
    private router = inject(Router);
    private route = inject(ActivatedRoute);
    private cdr = inject(ChangeDetectorRef);
    private notificationService = inject(NotificationService);

    ngOnInit() {
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.loadUnion(id);
        }
    }

    loadUnion(id: string) {
        this.loading = true;
        this.error = '';

        this.unionService.getUnionById(id).subscribe({
            next: (union) => {
                this.union = union;
                this.loading = false;
                this.cdr.detectChanges();
            },
            error: (err) => {
                this.error = err.error?.message || 'Impossible de charger l\'union.';
                this.loading = false;
                this.cdr.detectChanges();
            }
        });
    }

    openDeleteModal() {
        this.showDeleteModal = true;
    }

    closeDeleteModal() {
        this.showDeleteModal = false;
    }

    confirmDelete() {
        if (!this.union?.id) return;

        this.unionService.deleteUnion(this.union.id).subscribe({
            next: () => {
                this.closeDeleteModal();
                this.notificationService.success('Union supprimÃ©e avec succÃ¨s');
                setTimeout(() => {
                    this.router.navigate(['/unions']);
                }, 1000);
            },
            error: (err) => {
                this.error = err.error?.message || 'Impossible de supprimer l\'union.';
                this.notificationService.error(this.error);
                this.closeDeleteModal();
                this.cdr.detectChanges();
            }
        });
    }

    editUnion() {
        if (this.union?.id) {
            this.router.navigate(['/unions', this.union.id, 'edit']);
        }
    }
}

