import { Component, inject, OnInit, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { NotificationService } from 'ui-kit';
import { AuthService, ConventionService, ConventionMutuelleCentre } from '@mutuelle/core';
import { createIcons, icons } from 'lucide';

@Component({
    selector: 'app-conventions',
    standalone: true,
    imports: [CommonModule, RouterLink, FormsModule, ReactiveFormsModule],
    templateUrl: './conventions.html'
})
export class Conventions implements OnInit, AfterViewInit {
    private conventionService = inject(ConventionService);
    private authService = inject(AuthService);
    private notificationService = inject(NotificationService);
    private fb = inject(FormBuilder);

    conventions: ConventionMutuelleCentre[] = [];
    filteredConventions: ConventionMutuelleCentre[] = [];
    loading = false;
    mutuelleId: string | null = null;

    // Modal
    showAddModal = false;
    submitting = false;
    conventionForm!: FormGroup;

    // Filters
    searchTerm = '';
    statusFilter = '';

    // Stats
    totalConventions = 0;
    activeConventions = 0;
    expiredConventions = 0;
    toRenewConventions = 0;

    ngOnInit() {
        this.initForm();
        this.authService.currentUser$.subscribe(user => {
            if (user?.mutuelleId) {
                this.mutuelleId = user.mutuelleId;
                this.loadConventions();
            }
        });
    }

    initForm() {
        const today = new Date().toISOString().split('T')[0];
        const nextYear = new Date();
        nextYear.setFullYear(nextYear.getFullYear() + 1);
        const nextYearStr = nextYear.toISOString().split('T')[0];

        this.conventionForm = this.fb.group({
            numeroConvention: ['', Validators.required],
            mutuelleId: ['', Validators.required],
            centreSanteId: ['', Validators.required],
            dateDebut: [today, Validators.required],
            dateFin: [nextYearStr, Validators.required],
            tauxCouverture: [80, [Validators.required, Validators.min(0), Validators.max(100)]],
            active: [true]
        });
    }

    openAddModal() {
        this.initForm();
        this.showAddModal = true;
        setTimeout(() => createIcons({ icons }), 100);
    }

    closeAddModal() {
        this.showAddModal = false;
        this.conventionForm.reset();
    }

    submitConvention() {
        if (this.conventionForm.invalid) {
            this.conventionForm.markAllAsTouched();
            return;
        }

        this.submitting = true;
        const formData = this.conventionForm.value;

        setTimeout(() => {
            this.submitting = false;
            this.notificationService.success('Convention créée avec succès');
            this.closeAddModal();
            this.loadConventions();
        }, 1000);
    }

    ngAfterViewInit() {
        createIcons({ icons });
    }

    loadConventions() {
        if (!this.mutuelleId) return;

        this.loading = true;
        this.conventionService.getByMutuelle(this.mutuelleId).subscribe({
            next: (data: ConventionMutuelleCentre[]) => {
                this.conventions = data;
                this.filteredConventions = data;
                this.calculateStats();
                this.loading = false;
                setTimeout(() => createIcons({ icons }), 100);
            },
            error: (err: any) => {
                this.notificationService.error('Erreur lors du chargement des conventions');
                this.loading = false;
            }
        });
    }

    calculateStats() {
        this.totalConventions = this.conventions.length;
        this.activeConventions = this.conventions.filter(c => c.statut === 'ACTIVE' && this.isActive(c)).length;
        this.expiredConventions = this.conventions.filter(c => this.isExpired(c)).length;
        this.toRenewConventions = this.conventions.filter(c => this.isToRenew(c)).length;
    }

    isActive(convention: ConventionMutuelleCentre): boolean {
        const now = new Date();
        const debut = new Date(convention.dateDebut);
        const fin = convention.dateFin ? new Date(convention.dateFin) : new Date('2099-12-31');
        return convention.statut === 'ACTIVE' && now >= debut && now <= fin;
    }

    isExpired(convention: ConventionMutuelleCentre): boolean {
        if (!convention.dateFin) return false;
        const now = new Date();
        const fin = new Date(convention.dateFin);
        return now > fin;
    }

    isToRenew(convention: ConventionMutuelleCentre): boolean {
        if (!convention.dateFin) return false;
        const now = new Date();
        const fin = new Date(convention.dateFin);
        const threeMonthsFromNow = new Date();
        threeMonthsFromNow.setMonth(threeMonthsFromNow.getMonth() + 3);
        return convention.statut === 'ACTIVE' && fin > now && fin <= threeMonthsFromNow;
    }

    getStatus(convention: ConventionMutuelleCentre): { label: string; class: string } {
        if (this.isExpired(convention)) {
            return { label: 'Expirée', class: 'bg-red-100 text-red-700' };
        }
        if (this.isToRenew(convention)) {
            return { label: 'À renouveler', class: 'bg-yellow-100 text-yellow-700' };
        }
        if (this.isActive(convention)) {
            return { label: 'Active', class: 'bg-green-100 text-green-700' };
        }
        return { label: 'Inactive', class: 'bg-slate-100 text-slate-700' };
    }

    formatDate(date: Date | undefined): string {
        if (!date) return '-';
        return new Date(date).toLocaleDateString('fr-FR', { 
            day: 'numeric', 
            month: 'long', 
            year: 'numeric' 
        });
    }

    applyFilters() {
        let result = this.conventions;

        // Search filter
        if (this.searchTerm) {
            const search = this.searchTerm.toLowerCase();
            result = result.filter(c =>
                (c.numeroConvention?.toLowerCase().includes(search)) ||
                c.centreSante?.nom.toLowerCase().includes(search)
            );
        }

        // Status filter
        if (this.statusFilter === 'ACTIVE') {
            result = result.filter(c => this.isActive(c));
        } else if (this.statusFilter === 'EXPIRED') {
            result = result.filter(c => this.isExpired(c));
        } else if (this.statusFilter === 'TO_RENEW') {
            result = result.filter(c => this.isToRenew(c));
        }

        this.filteredConventions = result;
        setTimeout(() => createIcons({ icons }), 100);
    }

    renewConvention(convention: ConventionMutuelleCentre) {
        if (!convention.id) return;

        if (!confirm(`Renouveler la convention ${convention.numeroConvention} ?`)) {
            return;
        }

        // Calculer la nouvelle date de début
        const newDateDebut = new Date(convention.dateFin || new Date());
        newDateDebut.setDate(newDateDebut.getDate() + 1);
        
        // Nouvelle date de fin : 1 an après
        const newDateFin = new Date(newDateDebut);
        newDateFin.setFullYear(newDateFin.getFullYear() + 1);

        this.conventionService.renouveler(convention.id, newDateDebut, newDateFin).subscribe({
            next: (response: any) => {
                this.notificationService.success('Convention renouvelée avec succès');
                this.loadConventions();
            },
            error: (err: any) => {
                this.notificationService.error('Erreur lors du renouvellement');
            }
        });
    }

    exportList() {
        // TODO: Implement CSV export
    }
}
