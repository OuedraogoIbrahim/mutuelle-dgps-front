import { Component, OnInit, AfterViewInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { createIcons, icons } from 'lucide';
import { ActeMedicalService } from '../../services/acte-medical.service';
import { ActeMedical, ActeMedicalPayeParBeneficiaire, TYPE_SOINS_LABELS, STATUT_ACTE_LABELS, STATUT_ACTE_COLORS, TypeSoins } from '../../models/acte-medical.models';

@Component({
  selector: 'app-acte-medical-detail',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './acte-medical-detail.html'
})
export class ActeMedicalDetail implements OnInit, AfterViewInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private acteMedicalService = inject(ActeMedicalService);

  acteMedical = signal<ActeMedical | ActeMedicalPayeParBeneficiaire | null>(null);
  isLoading = signal(false);
  errorMessage = signal<string | null>(null);

  // Helper functions
  getTypeSoinsLabel = (type: string) => {
    // Si c'est un type d'enum connu
    if (type in TYPE_SOINS_LABELS) {
      return TYPE_SOINS_LABELS[type as TypeSoins];
    }
    // Sinon retourner le type tel quel (pour les types personnalisÃ©s)
    return type;
  };
  getStatutLabel = (statut: any) => STATUT_ACTE_LABELS[statut as keyof typeof STATUT_ACTE_LABELS] || statut;
  getStatutColor = (statut: any) => STATUT_ACTE_COLORS[statut as keyof typeof STATUT_ACTE_COLORS] || 'secondary';

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadActeMedical(id);
    }
  }

  ngAfterViewInit(): void {
    setTimeout(() => createIcons({ icons }), 100);
  }

  loadActeMedical(id: string): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    const type = this.route.snapshot.queryParamMap.get('type');

    if (type === 'payes') {
      // Charger l'acte mÃ©dical payÃ© par bÃ©nÃ©ficiaire
      this.acteMedicalService.getActeMedicalPayeParBeneficiaire(id).subscribe({
        next: (response) => {
          this.acteMedical.set(response);
          this.isLoading.set(false);
          setTimeout(() => createIcons({ icons }), 50);
        },
        error: (error) => {
          this.errorMessage.set('Impossible de charger les dÃ©tails de l\'acte mÃ©dical');
          this.isLoading.set(false);
        }
      });
    } else {
      // Charger l'acte mÃ©dical normal
      this.acteMedicalService.getActeMedical(id).subscribe({
        next: (response) => {
          this.acteMedical.set(response);
          this.isLoading.set(false);
          setTimeout(() => createIcons({ icons }), 50);
        },
        error: (error) => {
          this.errorMessage.set('Impossible de charger les dÃ©tails de l\'acte mÃ©dical');
          this.isLoading.set(false);
        }
      });
    }
  }

  goBack(): void {
    this.router.navigate(['/actes-medicaux']);
  }

  print(): void {
    window.print();
  }
}

