import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BordereauInterMutuelleService } from '../../services/bordereau-inter-mutuelle.service';
import { NotificationService } from 'ui-kit';
import { FormatAmountPipe } from '../../pipes/format-amount.pipe';
import { 
  BordereauInterMutuelle,
  Paiement, 
  StatutBordereauInterMutuelle,
  STATUT_BORDEREAU_INTER_LABELS,
  STATUT_BORDEREAU_INTER_COLORS,
  MODES_PAIEMENT
} from '../../models/bordereau-inter-mutuelle.models';

@Component({
  selector: 'app-bordereau-beneficiaire',
  standalone: true,
  imports: [CommonModule, FormsModule, FormatAmountPipe],
  templateUrl: './bordereau-beneficiaire.html'
})
export class BordereauBeneficiaireComponent implements OnInit {
  private bordereauService = inject(BordereauInterMutuelleService);
  private notificationService = inject(NotificationService);

  // Expose Math for template usage
  Math = Math;

  // Données
  bordereaux = signal<BordereauInterMutuelle[]>([]);
  historiquesPaiements = signal<Map<string, Paiement[]>>(new Map());
  
  // États
  isLoading = signal(false);
  isSubmittingAction = signal(false);
  isLoadingPayments = signal(false);
  currentPage = signal(0);
  pageSize = signal(20);
  totalPages = signal(0);
  totalElements = signal(0);

  // Filtres
  filtreStatut = signal<string>('');
  filtreDebut = signal<string>('');
  filtreFin = signal<string>('');

  // Modale détail
  showDetailModal = signal(false);
  selectedBordereau = signal<BordereauInterMutuelle | null>(null);

  // Modale approbation
  showApprovalModal = signal(false);
  approvalBordereau = signal<BordereauInterMutuelle | null>(null);

  // Modale rejet
  showRejectModal = signal(false);
  rejectBordereau = signal<BordereauInterMutuelle | null>(null);
  rejectMotif = signal<string>('');

  // Modale paiement
  showPaymentModal = signal(false);
  paymentBordereau = signal<BordereauInterMutuelle | null>(null);
  paymentMontant = signal<number>(0);
  paymentReference = signal<string>('');
  paymentMode = signal<string>('VIREMENT');
  paymentObservations = signal<string>('');

  modesPaiement = MODES_PAIEMENT;
  getStatutLabel = (statut: StatutBordereauInterMutuelle) => STATUT_BORDEREAU_INTER_LABELS[statut];
  getStatutColor = (statut: StatutBordereauInterMutuelle) => STATUT_BORDEREAU_INTER_COLORS[statut];

  ngOnInit(): void {
    this.loadBordereaux();
  }

  loadBordereaux(): void {
    this.isLoading.set(true);
    
    this.bordereauService.listBordereuxBeneficiaire(
      this.currentPage(),
      this.pageSize(),
      'dateCreation',
      'desc',
      this.filtreStatut() || undefined,
      this.filtreDebut() || undefined,
      this.filtreFin() || undefined
    ).subscribe({
      next: (response) => {
        this.bordereaux.set(response.content);
        this.totalElements.set(response.page.totalElements);
        this.totalPages.set(response.page.totalPages);
        this.isLoading.set(false);
      },
      error: (error) => {
        this.notificationService.error('Erreur lors du chargement des bordereaux');
        this.isLoading.set(false);
      }
    });
  }

  openDetailModal(bordereau: BordereauInterMutuelle): void {
    this.selectedBordereau.set(bordereau);
    this.showDetailModal.set(true);
    this.loadPaymentHistory(bordereau.id);
  }

  closeDetailModal(): void {
    this.showDetailModal.set(false);
    this.selectedBordereau.set(null);
  }

  loadPaymentHistory(bordereauId: string): void {
    this.isLoadingPayments.set(true);
    
    this.bordereauService.getPaymentHistory(bordereauId).subscribe({
      next: (paiements) => {
        const historiques = this.historiquesPaiements();
        historiques.set(bordereauId, paiements);
        this.historiquesPaiements.set(new Map(historiques));
        this.isLoadingPayments.set(false);
      },
      error: (error) => {
        this.notificationService.error('Erreur lors du chargement de l\'historique des paiements');
        this.isLoadingPayments.set(false);
      }
    });
  }

  openApprovalModal(bordereau: BordereauInterMutuelle): void {
    if (bordereau.statut !== StatutBordereauInterMutuelle.SOUMIS && 
        bordereau.statut !== StatutBordereauInterMutuelle.ENVOYE) {
      this.notificationService.error('Ce bordereau ne peut pas être approuvé');
      return;
    }
    this.approvalBordereau.set(bordereau);
    this.showApprovalModal.set(true);
  }

  closeApprovalModal(): void {
    this.showApprovalModal.set(false);
    this.approvalBordereau.set(null);
  }

  approveBordereau(): void {
    const bordereau = this.approvalBordereau();
    if (!bordereau) return;

    this.isSubmittingAction.set(true);

    this.bordereauService.approveBordereau(bordereau.id).subscribe({
      next: (response) => {
        this.notificationService.success('Bordereau approuvé avec succès');
        this.closeApprovalModal();
        this.loadBordereaux();
      },
      error: (error) => {
        this.notificationService.error('Erreur lors de l\'approbation du bordereau');
        this.isSubmittingAction.set(false);
      }
    });
  }

  openRejectModal(bordereau: BordereauInterMutuelle): void {
    if (bordereau.statut !== StatutBordereauInterMutuelle.SOUMIS && 
        bordereau.statut !== StatutBordereauInterMutuelle.ENVOYE) {
      this.notificationService.error('Ce bordereau ne peut pas être rejeté');
      return;
    }
    this.rejectBordereau.set(bordereau);
    this.rejectMotif.set('');
    this.showRejectModal.set(true);
  }

  closeRejectModal(): void {
    this.showRejectModal.set(false);
    this.rejectBordereau.set(null);
    this.rejectMotif.set('');
  }

  rejectBordereauConfirm(): void {
    if (!this.rejectMotif().trim()) {
      this.notificationService.error('Veuillez entrer un motif de rejet');
      return;
    }

    const bordereau = this.rejectBordereau();
    if (!bordereau) return;

    this.isSubmittingAction.set(true);

    this.bordereauService.rejectBordereau(bordereau.id, {
      motifRejet: this.rejectMotif()
    }).subscribe({
      next: (response) => {
        this.notificationService.success('Bordereau rejeté avec succès');
        this.closeRejectModal();
        this.loadBordereaux();
      },
      error: (error) => {
        this.notificationService.error('Erreur lors du rejet du bordereau');
        this.isSubmittingAction.set(false);
      }
    });
  }

  openPaymentModal(bordereau: BordereauInterMutuelle): void {
    if (bordereau.statut !== StatutBordereauInterMutuelle.VALIDE && 
        bordereau.statut !== StatutBordereauInterMutuelle.PARTIELLEMENT_PAYE) {
      this.notificationService.error('Ce bordereau ne peut pas être payé');
      return;
    }
    this.paymentBordereau.set(bordereau);
    
    // Proposer le solde restant comme montant par défaut
    const montantRestant = bordereau.montantTotal - bordereau.montantPaye;
    this.paymentMontant.set(montantRestant);
    
    this.paymentReference.set('');
    this.paymentMode.set('VIREMENT');
    this.paymentObservations.set('');
    this.showPaymentModal.set(true);
  }

  closePaymentModal(): void {
    this.showPaymentModal.set(false);
    this.paymentBordereau.set(null);
    this.paymentMontant.set(0);
    this.paymentReference.set('');
    this.paymentMode.set('VIREMENT');
    this.paymentObservations.set('');
  }

  recordPayment(): void {
    const bordereau = this.paymentBordereau();
    if (!bordereau) return;

    if (this.paymentMontant() <= 0) {
      this.notificationService.error('Le montant doit être supérieur à 0');
      return;
    }

    const montantRestant = bordereau.montantTotal - bordereau.montantPaye;
    if (this.paymentMontant() > montantRestant) {
      this.notificationService.error(`Le montant ne doit pas dépasser le solde restant (${montantRestant})`);
      return;
    }

    this.isSubmittingAction.set(true);

    this.bordereauService.recordPayment(bordereau.id, {
      montant: this.paymentMontant(),
      referencePaiement: this.paymentReference() || undefined,
      modePaiement: this.paymentMode() || undefined,
      observations: this.paymentObservations() || undefined
    }).subscribe({
      next: (response) => {
        this.notificationService.success('Paiement enregistré avec succès');
        this.closePaymentModal();
        this.loadBordereaux();
      },
      error: (error) => {
        this.notificationService.error('Erreur lors de l\'enregistrement du paiement');
        this.isSubmittingAction.set(false);
      }
    });
  }

  applyFilters(): void {
    this.currentPage.set(0);
    this.loadBordereaux();
  }

  resetFilters(): void {
    this.filtreStatut.set('SOUMIS');
    this.filtreDebut.set('');
    this.filtreFin.set('');
    this.currentPage.set(0);
    this.loadBordereaux();
  }

  previousPage(): void {
    if (this.currentPage() > 0) {
      this.currentPage.set(this.currentPage() - 1);
      this.loadBordereaux();
    }
  }

  nextPage(): void {
    if (this.currentPage() < this.totalPages() - 1) {
      this.currentPage.set(this.currentPage() + 1);
      this.loadBordereaux();
    }
  }

  goToPage(page: number): void {
    this.currentPage.set(page);
    this.loadBordereaux();
  }

  getPaymentHistoryForBordereau(bordereauId: string): Paiement[] {
    return this.historiquesPaiements().get(bordereauId) || [];
  }

  canApprove(bordereau: BordereauInterMutuelle): boolean {
    return bordereau.statut === StatutBordereauInterMutuelle.SOUMIS || 
           bordereau.statut === StatutBordereauInterMutuelle.ENVOYE;
  }

  canReject(bordereau: BordereauInterMutuelle): boolean {
    return bordereau.statut === StatutBordereauInterMutuelle.SOUMIS || 
           bordereau.statut === StatutBordereauInterMutuelle.ENVOYE;
  }

  canPay(bordereau: BordereauInterMutuelle): boolean {
    return (bordereau.statut === StatutBordereauInterMutuelle.VALIDE || 
            bordereau.statut === StatutBordereauInterMutuelle.PARTIELLEMENT_PAYE) &&
           bordereau.montantPaye < bordereau.montantTotal;
  }
}
