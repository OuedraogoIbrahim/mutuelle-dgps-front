import { Component, OnInit, AfterViewInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { createIcons, icons } from 'lucide';
import { BordereauService } from '../../services/bordereau.service';
import { Bordereau, STATUT_BORDEREAU_LABELS, STATUT_BORDEREAU_COLORS } from '../../models/bordereau.models';

@Component({
  selector: 'app-bordereau-detail',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './bordereau-detail.html'
})
export class BordereauDetail implements OnInit, AfterViewInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private bordereauService = inject(BordereauService);

  bordereau = signal<Bordereau | null>(null);
  isLoading = signal(false);
  isSending = signal(false);
  errorMessage = signal<string | null>(null);

  // Helper functions
  getStatutLabel = (statut: string) => STATUT_BORDEREAU_LABELS[statut as keyof typeof STATUT_BORDEREAU_LABELS] || statut;
  getStatutColor = (statut: string) => STATUT_BORDEREAU_COLORS[statut as keyof typeof STATUT_BORDEREAU_COLORS] || 'secondary';

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadBordereau(id);
    }
  }

  ngAfterViewInit(): void {
    setTimeout(() => createIcons({ icons }), 100);
  }

  loadBordereau(id: string): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.bordereauService.getBordereau(id).subscribe({
      next: (response) => {
        this.bordereau.set(response);
        this.isLoading.set(false);
        setTimeout(() => createIcons({ icons }), 50);
      },
      error: (error) => {
        this.errorMessage.set(error.error?.message || 'Erreur lors du chargement du bordereau');
        this.isLoading.set(false);
      }
    });
  }

  envoyerBordereau(): void {
    if (!this.bordereau()?.id) return;

    if (!confirm('ÃŠtes-vous sÃ»r de vouloir envoyer cette facture ? Cette action est irrÃ©versible.')) {
      return;
    }

    this.isSending.set(true);
    this.errorMessage.set(null);

    this.bordereauService.envoyerBordereau(this.bordereau()!.id).subscribe({
      next: (response) => {
        this.bordereau.set(response);
        this.isSending.set(false);
        setTimeout(() => createIcons({ icons }), 50);
      },
      error: (error) => {
        this.errorMessage.set(error.error?.message || 'Erreur lors de l\'envoi de la facture');
        this.isSending.set(false);
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/bordereaux']);
  }

  canSend(): boolean {
    return this.bordereau()?.statut === 'BROUILLON';
  }
}

