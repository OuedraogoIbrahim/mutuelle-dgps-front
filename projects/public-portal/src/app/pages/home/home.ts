import { Component, OnInit, OnDestroy, AfterViewInit, inject, ChangeDetectorRef } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { PublicActualitesService, PublicActualiteDTO } from '../../services/public-actualites.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.html',
  styleUrl: './home.css',
  imports: [RouterLink, CommonModule],
})
export class Home implements OnInit, OnDestroy, AfterViewInit {
  currentSlide = 0;
  timer: any;
  isAnimating = false;
  private actualitesService = inject(PublicActualitesService);
  private cdr = inject(ChangeDetectorRef);
  
  articles: any[] = [];

  slides = [
    {
      image: 'assets/images/home/brand_family.png',
      title: 'La solidarité',
      titleAccent: 'au cœur de la mutualité sociale',
      subtitle: 'Rejoignez une communauté forte et solidaire. Ensemble, batissons une protection sociale qui ne laisse personne de côté.',
      cta: 'Nous rejoindre',
      link: '/membership',
      badge: 'Communauté Unie',
      badgeIcon: 'users',
      badgeColor: 'emerald',
      theme: 'primary'
    },
    {
      image: 'assets/images/home/brand_assistance.png',
      title: 'Votre santé',
      titleAccent: 'notre engagement',
      subtitle: 'La plateforme nationale qui simplifie l\'accès aux meilleurs soins de santé pour tous les burkinabè.',
      cta: 'Consulter nos offres',
      link: '/mutuelles',
      badge: 'Priorité Santé',
      badgeIcon: 'heart',
      badgeColor: 'blue',
      theme: 'info'
    },
    {
      image: 'assets/images/home/brand_digital.png',
      title: 'Un réseau pour des soins de santé de',
      titleAccent: 'qualité',
      subtitle: 'Accédez aux établissements sanitaires à travers tout le pays.',
      cta: 'Voir la carte',
      link: '/mutuelles',
      badge: 'Proximité Totale',
      badgeIcon: 'map-pin',
      badgeColor: 'orange',
      theme: 'warning'
    }
  ];

  ngOnInit() {
    this.startAutoPlay();
    this.loadActualites();
  }

  loadActualites() {
    this.actualitesService.getActualites(0, 3).subscribe({
      next: (response) => {
        this.articles = response.content.map((actualite: PublicActualiteDTO) => ({
          id: actualite.id,
          title: actualite.titre,
          date: this.formatDate(actualite.datePublication),
          category: actualite.mutuelleNom || 'ActualitÃ©',
          summary: this.extractSummary(actualite.contenu),
          image: actualite.image || 'assets/images/placeholders/actualite-default.png'
        }));
      },
      error: (error) => {
        // Garder un tableau vide en cas d'erreur
        this.articles = [];
      }
    });
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' };
    return date.toLocaleDateString('fr-FR', options);
  }

  extractSummary(contenu: string): string {
    // Enlever les balises HTML et limiter Ã  150 caractÃ¨res
    const text = contenu.replace(/<[^>]*>/g, '');
    return text.length > 150 ? text.substring(0, 150) + '...' : text;
  }

  ngAfterViewInit() {
    if (typeof (window as any).lucide !== 'undefined') {
      (window as any).lucide.createIcons();
    }
  }

  ngOnDestroy() {
    this.stopAutoPlay();
  }

  startAutoPlay() {
    this.stopAutoPlay();
    this.timer = setInterval(() => {
      this.nextSlide();
    }, 5000);
  }

  stopAutoPlay() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  nextSlide() {
    if (this.isAnimating) return;
    this.goToSlide((this.currentSlide + 1) % this.slides.length);
  }

  prevSlide() {
    if (this.isAnimating) return;
    this.goToSlide((this.currentSlide - 1 + this.slides.length) % this.slides.length);
  }

  goToSlide(index: number) {
    if (this.isAnimating || index === this.currentSlide) return;
    
    this.isAnimating = true;
    this.currentSlide = index;
    this.cdr.markForCheck();
    
    setTimeout(() => {
      this.isAnimating = false;
    }, 1200);
    
    this.startAutoPlay();
  }

  getBadgeClass(color: string): string {
    const colorMap: { [key: string]: string } = {
      'emerald': 'bg-gradient-to-r from-emerald-600 to-emerald-500 shadow-emerald-600/30',
      'blue': 'bg-gradient-to-r from-blue-600 to-blue-500 shadow-blue-600/30',
      'orange': 'bg-gradient-to-r from-orange-500 to-orange-400 shadow-orange-500/30'
    };
    return colorMap[color] || colorMap['emerald'];
  }

  getAccentClass(theme: string): string {
    const themeMap: { [key: string]: string } = {
      'primary': 'text-emerald-600',
      'info': 'text-blue-600',
      'warning': 'text-orange-500'
    };
    return themeMap[theme] || themeMap['primary'];
  }
}
