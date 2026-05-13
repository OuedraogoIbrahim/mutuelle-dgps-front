import { Component, OnInit, AfterViewInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { createIcons, icons } from 'lucide';
import { MutuelleAgreee, TYPE_MUTUELLE_LABELS, SOURCE_LABELS } from '../../models/mutuelle-agreee.models';

@Component({
    selector: 'app-rims-detail',
    standalone: true,
    imports: [CommonModule, RouterModule],
    templateUrl: './rims-detail.html',
    styleUrl: './rims-detail.css'
})
export class RimsDetailComponent implements OnInit, AfterViewInit {
    private router = inject(Router);

    mutuelle = signal<MutuelleAgreee | null>(null);
    typeMutuelleLabels = TYPE_MUTUELLE_LABELS;
    sourceLabels = SOURCE_LABELS;

    ngOnInit() {
        // RÃ©cupÃ©rer les donnÃ©es depuis l'Ã©tat de navigation
        const navigation = this.router.getCurrentNavigation();
        const state = navigation?.extras?.state || history.state;

        if (state && state['mutuelle']) {
            this.mutuelle.set(state['mutuelle']);
        } else {
            this.router.navigate(['/rims']);
        }
    }

    ngAfterViewInit() {
        createIcons({ icons });
    }

    retour() {
        this.router.navigate(['/rims']);
    }

    getTypeLabel(type: string): string {
        return this.typeMutuelleLabels[type as keyof typeof this.typeMutuelleLabels] || type;
    }

    getSourceLabel(source: string): string {
        return this.sourceLabels[source as keyof typeof this.sourceLabels] || source;
    }

    formatDate(date: string): string {
        return new Date(date).toLocaleDateString('fr-FR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }
}

