import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MutuelleService, Mutuelle } from '../../services/mutuelle.service';
import { AuthService } from '../../services/auth.service';

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink],
    templateUrl: './dashboard.html',
    styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {
    private mutuelleService = inject(MutuelleService);
    private authService = inject(AuthService);
    private router = inject(Router);

    mutuelles = signal<Mutuelle[]>([]);
    loading = signal(true);
    error = signal('');
    currentUser = signal<any>(null);

    // Filtres de recherche
    searchNom = signal('');
    searchAbbreviation = signal('');

    ngOnInit() {
        this.currentUser.set(this.authService.getCurrentUser());
        this.loadMutuelles();
    }

    loadMutuelles(nom?: string, abbreviation?: string) {
        this.loading.set(true);
        this.error.set('');

        const filters = {
            nom: nom,
            abbreviation: abbreviation
        };

        this.mutuelleService.getMutuelles(filters).subscribe({
            next: (response) => {
                if (response.success && response.data) {
                    this.mutuelles.set(response.data);
                } else {
                    this.error.set('Erreur lors du chargement des mutuelles');
                }
                this.loading.set(false);
            },
            error: (error) => {
                this.error.set('Impossible de charger les mutuelles. Veuillez rÃ©essayer.');
                this.loading.set(false);
            }
        });
    }

    search() {
        console.log('ðŸ” Recherche avec filtres:', { 
            nom: this.searchNom(), 
            abbreviation: this.searchAbbreviation() 
        });
        this.loadMutuelles(this.searchNom(), this.searchAbbreviation());
    }

    resetFilters() {
        this.searchNom.set('');
        this.searchAbbreviation.set('');
        this.loadMutuelles();
    }

    logout() {
        this.authService.logout();
        this.router.navigate(['/login']);
    }
}

