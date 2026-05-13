import { Component, OnInit, AfterViewInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { createIcons, icons } from 'lucide';
import { BordereauService } from '../../services/bordereau.service';
import { ActeMedicalService } from '../../services/acte-medical.service';
import { CentreSante } from '../../models/acte-medical.models';
import { ActeMedical } from '../../models/acte-medical.models';
import { NotificationService } from 'ui-kit';
import { 
  GenerateBordereauMultipleResponse, 
  Bordereau,
  CentreIgnore,
  StatistiquesGenerationMutuelle 
} from '../../models/bordereau.models';

interface PreviewActe {
  id: string;
  reference: string;
  dateActe: string;
  beneficiaire: string;
  numeroAdherent: string;
  montantTotal: number;
  montantPrisEnCharge: number;
}

@Component({
  selector: 'app-bordereau-generate',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './bordereau-generate.html'
})
export class BordereauGenerateComponent implements OnInit, AfterViewInit {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private bordereauService = inject(BordereauService);
  private acteMedicalService = inject(ActeMedicalService);
  private notificationService = inject(NotificationService);

  // Form
  generateForm!: FormGroup;

  // Signals
  centresSante = signal<CentreSante[]>([]);
  actesPreview = signal<PreviewActe[]>([]);
  isLoadingCentres = signal(false);
  isLoadingPreview = signal(false);
  isGenerating = signal(false);
  errorMessage = signal<string | null>(null);
  showPreview = signal(false);
  searchCentre = signal('');
  showCentreDropdown = signal(false);
  selectedCentre = signal<CentreSante | null>(null);
  
  // Résultats de la génération multiple
  bordereauxGeneres = signal<Bordereau[]>([]);
  centresIgnores = signal<CentreIgnore[]>([]);
  statistiques = signal<StatistiquesGenerationMutuelle | null>(null);
  showResults = signal(false);
  successMessage = signal<string | null>(null);

  // Expose Math for template
  protected readonly Math = Math;

  ngOnInit(): void {
    this.initForm();
    this.loadCentresSante();
  }

  ngAfterViewInit(): void {
    setTimeout(() => createIcons({ icons }), 100);
  }

  initForm(): void {
    // Date par défaut: premier et dernier jour du mois précédent
    const today = new Date();
    const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const lastDayOfLastMonth = new Date(today.getFullYear(), today.getMonth(), 0);

    this.generateForm = this.fb.group({
      centreSanteId: [''],
      dateDebut: [this.formatDate(lastMonth), Validators.required],
      dateFin: [this.formatDate(lastDayOfLastMonth), Validators.required]
    });
  }

  formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  loadCentresSante(): void {
    this.isLoadingCentres.set(true);
    this.acteMedicalService.getCentresSanteAvecConventions().subscribe({
      next: (centres) => {
        this.centresSante.set(centres);
        this.isLoadingCentres.set(false);
      },
      error: (error: any) => {
        this.notificationService.error('Impossible de charger les centres de santé');
        this.isLoadingCentres.set(false);
      }
    });
  }

  previewActes(): void {
    const { dateDebut, dateFin } = this.generateForm.value;
    
    if (!dateDebut || !dateFin) {
      this.notificationService.error('Veuillez saisir les dates de début et de fin');
      return;
    }

    const centreSanteId = this.generateForm.value.centreSanteId || null;

    // Valider les dates
    if (new Date(dateDebut) > new Date(dateFin)) {
      this.notificationService.error('La date de début doit être antérieure à la date de fin');
      return;
    }

    this.isLoadingPreview.set(true);
    this.errorMessage.set(null);

    // Charger les actes en attente pour la période
    this.acteMedicalService.getActesMedicaux(
      0,
      1000, // Charger tous les actes
      'dateActe,asc',
      centreSanteId,
      'EN_ATTENTE', // Seulement les actes en attente
      dateDebut,
      dateFin
    ).subscribe({
      next: (response) => {
        if (response.content.length === 0) {
          this.errorMessage.set('Aucun acte médical en attente trouvé pour cette période');
          this.actesPreview.set([]);
          this.showPreview.set(false);
        } else {
          const preview: PreviewActe[] = response.content.map((acte: ActeMedical) => ({
            id: acte.id,
            reference: acte.reference,
            dateActe: acte.dateActe,
            beneficiaire: `${acte.beneficiaire.nom} ${acte.beneficiaire.prenom}`,
            numeroAdherent: acte.beneficiaire.numeroAdherent || acte.beneficiaire.numeroCarteAdherent || '',
            montantTotal: acte.montantTotal,
            montantPrisEnCharge: acte.montantPrisEnCharge || acte.partMutuelle || 0
          }));
          this.actesPreview.set(preview);
          this.showPreview.set(true);
        }
        this.isLoadingPreview.set(false);
        setTimeout(() => createIcons({ icons }), 50);
      },
      error: (error: any) => {
        this.errorMessage.set('Impossible de charger la prévisualisation des actes');
        this.isLoadingPreview.set(false);
      }
    });
  }

  getTotalMontant(): number {
    return this.actesPreview().reduce((sum, acte) => sum + acte.montantTotal, 0);
  }

  getTotalPrisEnCharge(): number {
    return this.actesPreview().reduce((sum, acte) => sum + acte.montantPrisEnCharge, 0);
  }

  genererBordereau(): void {
    const { dateDebut, dateFin } = this.generateForm.value;
    
    if (!dateDebut || !dateFin) {
      this.notificationService.error('Veuillez saisir les dates de début et de fin');
      return;
    }

    const centreSanteId = this.generateForm.value.centreSanteId || null;

    this.isGenerating.set(true);
    this.successMessage.set(null);
    this.showResults.set(false);

    this.bordereauService.genererBordereau(centreSanteId, dateDebut, dateFin).subscribe({
      next: (response: any) => {
        this.isGenerating.set(false);
        
        // Vérifier si c'est une réponse multiple
        if (this.isMultipleResponse(response)) {
          // Réponse multiple (plusieurs bordereaux)
          this.bordereauxGeneres.set(response.data);
          this.centresIgnores.set(response.centres_ignores || []);
          this.statistiques.set(response.statistiques || null);
          this.successMessage.set(response.message);
          this.showResults.set(true);
          this.notificationService.success(response.message);
          // Réinitialiser les icônes après l'affichage des résultats
          setTimeout(() => createIcons({ icons }), 100);
        } else {
          // Réponse simple (un seul bordereau)
          this.notificationService.success(`Bordereau ${response.reference} généré avec succès (${response.nombreActes} actes)`);
          this.router.navigate(['/bordereaux']);
        }
      },
      error: (error: any) => {
        let message = 'Impossible de générer le bordereau';
        if (error.error?.message) {
          message = error.error.message;
        } else if (error.error?.errors) {
          const errors = Object.values(error.error.errors).join(', ');
          message = `Erreur de validation: ${errors}`;
        }
        this.notificationService.error(message);
        this.isGenerating.set(false);
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/bordereaux']);
  }

  resetPreview(): void {
    this.showPreview.set(false);
    this.actesPreview.set([]);
    this.errorMessage.set(null);
  }

  get filteredCentres(): CentreSante[] {
    const search = this.searchCentre().toLowerCase();
    if (!search) {
      return this.centresSante();
    }
    return this.centresSante().filter(c => 
      c.nom.toLowerCase().includes(search) || 
      c.ville?.toLowerCase().includes(search)
    );
  }

  selectCentre(centre: CentreSante): void {
    this.selectedCentre.set(centre);
    this.generateForm.patchValue({ centreSanteId: centre.id });
    this.showCentreDropdown.set(false);
    this.searchCentre.set('');
    this.resetPreview();
    setTimeout(() => createIcons({ icons }), 50);
  }

  toggleCentreDropdown(): void {
    this.showCentreDropdown.set(!this.showCentreDropdown());
    if (this.showCentreDropdown()) {
      setTimeout(() => {
        createIcons({ icons });
        const input = document.getElementById('search-centre');
        input?.focus();
      }, 100);
    }
  }

  clearCentre(): void {
    this.selectedCentre.set(null);
    this.generateForm.patchValue({ centreSanteId: '' });
    this.searchCentre.set('');
    this.resetPreview();
  }

  // Type guard pour vérifier si la réponse est multiple
  private isMultipleResponse(response: any): response is GenerateBordereauMultipleResponse {
    return 'data' in response && Array.isArray(response.data);
  }

  navigateToBordereau(bordereauId: string): void {
    this.router.navigate(['/bordereaux', bordereauId]);
  }

  resetForm(): void {
    this.showResults.set(false);
    this.bordereauxGeneres.set([]);
    this.centresIgnores.set([]);
    this.statistiques.set(null);
    this.successMessage.set(null);
    this.initForm();
    this.resetPreview();
  }
}
