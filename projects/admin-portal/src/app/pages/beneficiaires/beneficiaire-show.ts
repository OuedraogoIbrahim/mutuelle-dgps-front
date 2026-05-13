import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { BeneficiaireService, Beneficiaire, BeneficiaireType } from '../../services/beneficiaire.service';

@Component({
  selector: 'app-beneficiaire-show',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './beneficiaire-show.html'
})
export class BeneficiaireShowComponent implements OnInit {
  private beneficiaireService = inject(BeneficiaireService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  beneficiaire = signal<Beneficiaire | null>(null);
  isLoading = signal(false);
  errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    const id = this.route.snapshot.params['id'];
    const type = this.route.snapshot.queryParams['type'] as BeneficiaireType;

    if (!id || !type) {
      this.errorMessage.set('ParamÃ¨tres manquants');
      return;
    }

    this.loadBeneficiaire(id, type);
  }

  loadBeneficiaire(id: string, type: BeneficiaireType): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.beneficiaireService.getBeneficiaireById(id, type).subscribe({
      next: (beneficiaire) => {
        this.beneficiaire.set(beneficiaire);
        this.isLoading.set(false);
      },
      error: (error) => {
        this.errorMessage.set('Erreur lors du chargement des dÃ©tails');
        this.isLoading.set(false);
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/beneficiaires']);
  }

  getStatutBadgeClass(statut: string): string {
    switch (statut) {
      case 'ACTIF': return 'bg-success/10 text-success';
      case 'INACTIF': return 'bg-slate-100 text-slate-600';
      case 'SUSPENDU': return 'bg-danger/10 text-danger';
      default: return 'bg-slate-100 text-slate-600';
    }
  }

  getStatutCotisanteBadgeClass(statut: string): string {
    switch (statut) {
      case 'Ã  jour': return 'bg-green-100 text-green-800';
      case 'non Ã  jour': return 'bg-orange-100 text-orange-800';
      default: return 'bg-slate-100 text-slate-600';
    }
  }

  formatDate(dateString: string): string {
    if (!dateString) return 'â€”';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR');
  }
}

