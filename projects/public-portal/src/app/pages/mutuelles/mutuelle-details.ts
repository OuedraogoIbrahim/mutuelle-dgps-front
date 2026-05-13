import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PublicMutuelleService, PublicMutuelleDTO } from '@mutuelle/core';

@Component({
  selector: 'app-mutuelle-details',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './mutuelle-details.html',
  styleUrl: './mutuelle-details.css',
})
export class MutuelleDetails implements OnInit {
  mutuelle = signal<PublicMutuelleDTO | null>(null);
  loading = signal(true);
  error = signal<string | null>(null);

  constructor(
    private route: ActivatedRoute,
    private publicMutuelleService: PublicMutuelleService
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadMutuelle(id);
    } else {
      this.error.set('ID de mutuelle manquant');
      this.loading.set(false);
    }
  }

  loadMutuelle(id: string) {
    this.loading.set(true);
    this.error.set(null);

    this.publicMutuelleService.getMutuelleById(id).subscribe({
      next: (data) => {
        this.mutuelle.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        if (err.status === 404) {
          this.error.set('Mutuelle non trouvÃ©e ou inactive');
        } else {
          this.error.set('Erreur lors du chargement des dÃ©tails de la mutuelle');
        }
        this.loading.set(false);
      }
    });
  }

  getTypeLabel(type: string): string {
    const labels: { [key: string]: string } = {
      'COMMUNAUTAIRE': 'Communautaire',
      'PROFESSIONNELLE': 'Professionnelle',
      'ENTREPRISE': 'Entreprise'
    };
    return labels[type] || type;
  }

  getTypeColor(type: string): string {
    const colors: { [key: string]: string } = {
      'COMMUNAUTAIRE': 'bg-green-100 text-green-700',
      'PROFESSIONNELLE': 'bg-blue-100 text-blue-700',
      'ENTREPRISE': 'bg-purple-100 text-purple-700'
    };
    return colors[type] || 'bg-slate-100 text-slate-700';
  }

  formatCotisation(amount: number): string {
    return new Intl.NumberFormat('fr-FR').format(amount);
  }
}

