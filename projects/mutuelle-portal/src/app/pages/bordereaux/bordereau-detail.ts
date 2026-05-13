import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { BordereauService, PaiementRequest, RejetRequest } from '../../services/bordereau.service';
import { Bordereau, Paiement, StatutBordereau, STATUT_BORDEREAU_LABELS, STATUT_BORDEREAU_COLORS, MODES_PAIEMENT } from '../../models/bordereau.models';

@Component({
  selector: 'app-bordereau-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './bordereau-detail.html'
})
export class BordereauDetailComponent implements OnInit {
  private bordereauService = inject(BordereauService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  bordereau = signal<Bordereau | null>(null);
  paiements = signal<Paiement[]>([]);
  loading = signal(false);
  
  // Modales
  showApprouveModal = signal(false);
  showRejetModal = signal(false);
  showPaiementModal = signal(false);
  
  // Formulaires
  rejetForm: FormGroup;
  paiementForm: FormGroup;

  // Helpers
  getStatutLabel = (statut: StatutBordereau) => STATUT_BORDEREAU_LABELS[statut];
  getStatutColor = (statut: StatutBordereau) => STATUT_BORDEREAU_COLORS[statut];
  StatutBordereau = StatutBordereau;
  modesPaiement = MODES_PAIEMENT;

  constructor() {
    this.rejetForm = this.fb.group({
      motifRejet: ['', Validators.required]
    });

    this.paiementForm = this.fb.group({
      montantPaye: [0, [Validators.required, Validators.min(0.01)]],
      modePaiement: ['VIREMENT', Validators.required],
      referencePaiement: [''],
      commentaire: ['']
    });
  }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadBordereau(id);
      this.loadPaiements(id);
    }
  }

  loadBordereau(id: string) {
    this.loading.set(true);
    this.bordereauService.getBordereau(id).subscribe({
      next: (bordereau) => {
        this.bordereau.set(bordereau);
        this.loading.set(false);
        
        // Pré-remplir le montant restant pour le paiement
        if (bordereau.montantRestant > 0) {
          this.paiementForm.patchValue({
            montantPaye: bordereau.montantRestant
          });
        }
      },
      error: (error) => {
        this.loading.set(false);
      }
    });
  }

  loadPaiements(id: string) {
    this.bordereauService.getPaiements(id).subscribe({
      next: (paiements) => this.paiements.set(paiements),
      error: (error) => console.error('Erreur chargement paiements:', error)
    });
  }

  openApprouveModal() {
    this.showApprouveModal.set(true);
  }

  closeApprouveModal() {
    this.showApprouveModal.set(false);
  }

  confirmerApprobation() {
    const bordereau = this.bordereau();
    if (!bordereau) return;

    this.bordereauService.approuverBordereau(bordereau.id).subscribe({
      next: (updated) => {
        this.bordereau.set(updated);
        this.closeApprouveModal();
        alert('Bordereau approuvé avec succès');
      },
      error: (error) => {
        alert('Erreur lors de l\'approbation du bordereau');
      }
    });
  }

  openRejetModal() {
    this.showRejetModal.set(true);
    this.rejetForm.reset();
  }

  closeRejetModal() {
    this.showRejetModal.set(false);
  }

  confirmerRejet() {
    const bordereau = this.bordereau();
    if (!bordereau || this.rejetForm.invalid) return;

    const request: RejetRequest = this.rejetForm.value;

    this.bordereauService.rejeterBordereau(bordereau.id, request).subscribe({
      next: (updated) => {
        this.bordereau.set(updated);
        this.closeRejetModal();
        alert('Bordereau rejeté');
      },
      error: (error) => {
        alert('Erreur lors du rejet du bordereau');
      }
    });
  }

  openPaiementModal() {
    this.showPaiementModal.set(true);
  }

  closePaiementModal() {
    this.showPaiementModal.set(false);
  }

  confirmerPaiement() {
    const bordereau = this.bordereau();
    if (!bordereau || this.paiementForm.invalid) return;

    const request: PaiementRequest = this.paiementForm.value;

    // Validation du montant
    if (request.montantPaye > bordereau.montantRestant) {
      alert('Le montant ne peut pas dépasser le montant restant');
      return;
    }

    this.bordereauService.enregistrerPaiement(bordereau.id, request).subscribe({
      next: (updated) => {
        this.bordereau.set(updated);
        this.loadPaiements(bordereau.id);
        this.closePaiementModal();
        this.paiementForm.reset({ modePaiement: 'VIREMENT' });
        alert('Paiement enregistré avec succès');
      },
      error: (error) => {
        alert('Erreur lors de l\'enregistrement du paiement');
      }
    });
  }

  retourListe() {
    this.router.navigate(['/bordereaux']);
  }
}
