import { Component, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PublicStatisticsService, PublicStatistics } from '../../services/public-statistics.service';

@Component({
  selector: 'app-statistiques',
  templateUrl: './statistiques.html',
  styleUrls: ['./statistiques.css'],
  standalone: true,
  imports: [CommonModule]
})
export class StatistiquesComponent {
  statistics = signal<PublicStatistics | null>(null);
  loading = signal(true);
  error = signal<string | null>(null);
  
  // Signals pour l'animation des chiffres
  animatedMutuellesCommunautaires = signal(0);
  animatedMutuellesProfessionnelles = signal(0);
  animatedTotalMutuelles = signal(0);
  animatedStructuresFaitieres = signal(0);
  animatedStructuresAppui = signal(0);
  animatedCentresSante = signal(0);
  animatedDocumentation = signal(0);

  constructor(private statisticsService: PublicStatisticsService) {
    this.loadStatistics();
  }

  private loadStatistics() {
    this.loading.set(true);
    this.error.set(null);

    this.statisticsService.getStatistics().subscribe({
      next: (data) => {

        this.statistics.set(data);
        this.loading.set(false);
        
        // Déclencher les animations après que les données soient chargées
        setTimeout(() => {
          this.animateNumbers();
        }, 300);
      },
      error: (err) => {
        this.error.set('Erreur lors du chargement des statistiques');
        this.loading.set(false);
      }
    });
  }

  /**
   * Anime les chiffres des statistiques
   */
  private animateNumbers() {
    if (!this.statistics()) return;
    
    const stats = this.statistics()!;
    const duration = 1500; // Durée de l'animation en ms
    const steps = 60;
    const stepDuration = duration / steps;

    // Animation mutuelles communautaires
    this.animateValue(
      this.animatedMutuellesCommunautaires,
      this.totalMutuellesCommunautaires,
      steps,
      stepDuration
    );

    // Animation mutuelles professionnelles
    this.animateValue(
      this.animatedMutuellesProfessionnelles,
      this.totalMutuellesProfessionnelles,
      steps,
      stepDuration
    );

    // Animation total mutuelles
    this.animateValue(
      this.animatedTotalMutuelles,
      this.totalMutuelles,
      steps,
      stepDuration
    );

    // Animation structures faitières
    this.animateValue(
      this.animatedStructuresFaitieres,
      this.totalStructuresFaitieres,
      steps,
      stepDuration
    );

    // Animation structures d'appui
    this.animateValue(
      this.animatedStructuresAppui,
      this.structuresAppui,
      steps,
      stepDuration
    );

    // Animation centres de santé
    this.animateValue(
      this.animatedCentresSante,
      this.centresSante,
      steps,
      stepDuration
    );

    // Animation documentation
    this.animateValue(
      this.animatedDocumentation,
      this.documentation,
      steps,
      stepDuration
    );
  }

  /**
   * Fonction générique pour animer une valeur avec overshoot
   */
  private animateValue(
    signal: any,
    targetValue: number,
    steps: number,
    stepDuration: number
  ) {
    let currentStep = 0;
    const totalSteps = steps + 20; // Ajouter des étapes pour le retour
    const overshoot = 1.3; // 30% de dépassement

    const interval = setInterval(() => {
      currentStep++;
      
      // Easing function avec overshoot (Back Easing)
      let progress = currentStep / totalSteps;
      let easedValue: number;

      if (progress <= steps / totalSteps) {
        // Phase de dépassement
        easedValue = Math.floor(targetValue * overshoot * progress / (steps / totalSteps));
      } else {
        // Phase de retour Ã  la valeur exacte avec easing
        const returnProgress = (progress - (steps / totalSteps)) / (1 - (steps / totalSteps));
        // Easing out cubic pour le retour
        const easeOut = 1 - Math.pow(1 - returnProgress, 3);
        easedValue = Math.floor(targetValue * overshoot - (targetValue * overshoot - targetValue) * easeOut);
      }

      signal.set(Math.floor(easedValue));

      if (currentStep >= totalSteps) {
        clearInterval(interval);
        signal.set(targetValue);
      }
    }, stepDuration);
  }

  /**
   * Calcule le nombre total de mutuelles communautaires
   */
  get totalMutuellesCommunautaires(): number {
    if (!this.statistics()) return 0;
    return (this.statistics()!.mutuellesCommunautairesAgreees || 0) +
           (this.statistics()!.mutuellesCommunautairesNonAgreees || 0);
  }

  /**
   * Calcule le nombre total de mutuelles professionnelles
   */
  get totalMutuellesProfessionnelles(): number {
    if (!this.statistics()) return 0;
    return (this.statistics()!.mutuellesProfessionnellesAgreees || 0) +
           (this.statistics()!.mutuellesProfessionnellesNonAgreees || 0);
  }

  /**
   * Calcule le nombre total de mutuelles
   */
  get totalMutuelles(): number {
    return this.totalMutuellesCommunautaires + this.totalMutuellesProfessionnelles;
  }

  /**
   * Calcule le nombre total de structures faitières (fédérations + unions)
   */
  get totalStructuresFaitieres(): number {
    if (!this.statistics()) return 0;
    return (this.statistics()!.federationsAgreees || 0) +
           (this.statistics()!.unionsAgreees || 0);
  }

  /**
   * Retourne les mutuelles communautaires agréées
   */
  get mutuellesCommunautairesAgreees(): number {
    return this.statistics()?.mutuellesCommunautairesAgreees || 0;
  }

  /**
   * Retourne les mutuelles communautaires non agréées
   */
  get mutuellesCommunautairesNonAgreees(): number {
    return this.statistics()?.mutuellesCommunautairesNonAgreees || 0;
  }

  /**
   * Retourne les mutuelles professionnelles agréées
   */
  get mutuellesProfessionnellesAgreees(): number {
    return this.statistics()?.mutuellesProfessionnellesAgreees || 0;
  }

  /**
   * Retourne les mutuelles professionnelles non agréées
   */
  get mutuellesProfessionnellesNonAgreees(): number {
    return this.statistics()?.mutuellesProfessionnellesNonAgreees || 0;
  }

  /**
   * Retourne les fédérations agréées
   */
  get federationsAgreees(): number {
    return this.statistics()?.federationsAgreees || 0;
  }

  /**
   * Retourne les unions agréées
   */
  get unionsAgreees(): number {
    return this.statistics()?.unionsAgreees || 0;
  }

  /**
   * Retourne les structures d'appui
   */
  get structuresAppui(): number {
    return this.statistics()?.structuresAppui || 0;
  }

  /**
   * Retourne les centres de santé
   */
  get centresSante(): number {
    return this.statistics()?.centresSante || 0;
  }

  /**
   * Retourne la documentation disponible
   */
  get documentation(): number {
    return this.statistics()?.documentation || 0;
  }
}

