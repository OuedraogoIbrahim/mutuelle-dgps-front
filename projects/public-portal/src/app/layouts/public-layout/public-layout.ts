import { Component, OnInit, HostListener, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { ConfigurationService, ConfigurationData } from '../../services/configuration.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-public-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './public-layout.html',
  styleUrl: './public-layout.css',
})
export class PublicLayout implements OnInit {
  backgroundHidden = false;
  isHome = true;
  currentYear = new Date().getFullYear();
  
  // Signal pour le menu mobile
  mobileMenuOpen = signal(false);
  
  // Signal pour le statut de connexion
  isAuthenticated = signal(false);
  currentUser = signal<any>(null);
  
  // Signal pour les configurations
  config = signal<ConfigurationData>({
    adresse: null,
    email: null,
    telephone: null,
    facebook: null,
    twitter: null,
    linkedin: null,
    nom_application: null
  });

  private router = inject(Router);
  private configService = inject(ConfigurationService);
  private authService = inject(AuthService);

  @HostListener('window:scroll', [])
  onWindowScroll() {
    this.backgroundHidden = window.scrollY > 50;
  }

  ngOnInit() {
    // Check initial route
    this.isHome = this.router.url === '/' || this.router.url === '/home';

    // Listen for route changes
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: NavigationEnd) => {
      this.isHome = event.url === '/' || event.url === '/home';
      // Smooth scroll to top on navigation
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    
    // Charger les configurations
    this.loadConfigurations();
    
    // VÃ©rifier l'Ã©tat de l'authentification
    this.checkAuthentication();
    
    // Observer les changements d'utilisateur connectÃ©
    this.authService.currentUser$.subscribe(user => {
      this.currentUser.set(user);
      this.isAuthenticated.set(!!user);
    });
  }
  
  private checkAuthentication(): void {
    const isLoggedIn = this.authService.isLoggedIn();
    this.isAuthenticated.set(isLoggedIn);
    if (isLoggedIn) {
      const user = this.authService.getCurrentUser();
      this.currentUser.set(user);
    }
  }
  
  private loadConfigurations(): void {
    this.configService.getConfigurationData().subscribe({
      next: (data) => {
        this.config.set(data);
      },
      error: (error) => {
      }
    });
  }

  // Basculer le menu mobile ouvert/fermÃ©
  toggleMobileMenu(): void {
    this.mobileMenuOpen.set(!this.mobileMenuOpen());
  }

  // Fermer le menu mobile
  closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }
  
  // DÃ©connexion
  logout(): void {
    this.authService.logout();
    this.isAuthenticated.set(false);
    this.currentUser.set(null);
    this.router.navigate(['/login']);
  }
}
