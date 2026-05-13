import { Component, OnInit, inject, HostListener, AfterViewInit } from '@angular/core';
import { Router, RouterOutlet, RouterModule, NavigationStart, NavigationEnd, NavigationCancel, NavigationError } from '@angular/router';
import { CommonModule } from '@angular/common';
import { BreadcrumbComponent } from '../components/breadcrumb/breadcrumb';
import { LoaderService, ToastContainerComponent } from 'ui-kit';
import { AuthService } from '../services/auth.service';
import { createIcons, icons } from 'lucide';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, RouterModule, CommonModule, BreadcrumbComponent, ToastContainerComponent],
  templateUrl: './layout.html',
  styleUrl: './layout.css',
})
export class LayoutComponent implements OnInit, AfterViewInit {
  loaderService = inject(LoaderService);
  private router = inject(Router);
  private authService = inject(AuthService);

  isCollapsed = true;
  isHovered = false;
  isLoading = false;
  currentUser$ = this.authService.currentUser$;

  // UI State
  quickSearchQuery = '';
  quickSearchOpen = false;
  notificationsOpen = false;
  switchAccountOpen = false;
  userMenuOpen = false;
  activitiesOpen = false;
  mobileMenuOpen = false;
  
  // Menu groups state
  expandedGroups: { [key: string]: boolean } = {};

  menuItems: any[] = [
    { type: 'divider', title: 'TABLEAU DE BORD' },
    {
      title: 'Tableau de Bord',
      icon: 'layout-dashboard',
      link: '/',
      type: 'item'
    },

    { type: 'divider', title: 'GESTION DES UTILISATEURS' },
    {
      title: 'Utilisateurs',
      icon: 'users',
      link: '/users',
      type: 'item'
    },
    // {
    //   title: 'RÃ´les & Permissions',
    //   icon: 'shield',
    //   link: '/roles',
    //   type: 'item'
    // },

    { type: 'divider', title: 'RÃ‰FÃ‰RENTIELS GÃ‰OGRAPHIQUES' },
    {
      title: 'RÃ©gions',
      icon: 'globe',
      link: '/regions',
      type: 'item'
    },
    {
      title: 'Provinces',
      icon: 'map',
      link: '/provinces',
      type: 'item'
    },
    {
      title: 'Communes',
      icon: 'building-2',
      link: '/communes',
      type: 'item'
    },

    { type: 'divider', title: 'AGRÃ‰MENT' },
    {
      title: 'Liste des dossiers',
      icon: 'file-check',
      link: '/demandes-agrement',
      type: 'item'
    },
    {
      title: 'Mes dossiers',
      icon: 'folder-open',
      link: '/mes-dossiers',
      type: 'item'
    },
    {
      title: 'RNIMS',
      icon: 'book-open',
      link: '/rims',
      type: 'item'
    },

    { type: 'divider', title: 'GESTION DES MUTUELLES SOCIALES' },
    {
      title: 'Structures faÃ®tiÃ¨res',
      icon: 'network',
      type: 'group',
      children: [
        {
          title: 'FÃ©dÃ©rations',
          icon: 'network',
          link: '/federations',
          type: 'item'
        },
        {
          title: 'Unions',
          icon: 'git-merge',
          link: '/unions',
          type: 'item'
        }
      ]
    },
    {
      title: 'Mutuelles sociales',
      icon: 'umbrella',
      link: '/mutuelles',
      type: 'item'
    },
    {
      title: 'Initiatives mutualistes',
      icon: 'leaf',
      link: '/initiatives-mutuelles',
      type: 'item'
    },
    {
      title: 'BÃ©nÃ©ficiaires',
      icon: 'users',
      link: '/beneficiaires',
      type: 'item'
    },
    // {
    //   title: 'Statistiques Mutuelle',
    //   icon: 'bar-chart-3',
    //   link: '/statistiques-mutuelle',
    //   type: 'item'
    // },
    {
      title: 'Structures d\'appui',
      icon: 'handshake',
      link: '/structures-accompagnement',
      type: 'item'
    },

    { type: 'divider', title: 'CENTRES de sANTÃ‰' },
    {
      title: 'Centres de santÃ©',
      icon: 'hospital',
      link: '/centres-sante',
      type: 'item'
    },
    {
      title: 'Conventions',
      icon: 'file-text',
      link: '/conventions',
      type: 'item'
    },

    // { type: 'divider', title: 'SERVICES' },
    // {
    //   title: 'Services Standards',
    //   icon: 'briefcase-medical',
    //   link: '/services-standards',
    //   type: 'item'
    // },

    // { type: 'divider', title: 'CENTRES DE SANTÃ‰' },
    // {
    //   title: 'Types de Centres',
    //   icon: 'tag',
    //   link: '/types-centres-sante',
    //   type: 'item'
    // },
    // {
    //   title: 'Centres de SantÃ©',
    //   icon: 'stethoscope',
    //   link: '/centres-sante',
    //   type: 'item'
    // },
    // {
    //   title: 'Conventions',
    //   icon: 'file-signature',
    //   link: '/conventions',
    //   type: 'item'
    // },

    { type: 'divider', title: 'COMMUNICATION' },
    {
      title: 'ActualitÃ©s',
      icon: 'newspaper',
      link: '/actualites',
      type: 'item'
    },
    {
      title: 'Documentation',
      icon: 'book-open',
      link: '/documentation',
      type: 'item'
    },

    // { type: 'divider', title: 'SYSTÃˆME' },
    // {
    //   title: 'APIs',
    //   icon: 'server',
    //   link: '/apis',
    //   type: 'item'
    // }
  ];

  ngOnInit() {
    // Subscribe to router events to show/hide loader
    this.router.events.subscribe(event => {
      if (event instanceof NavigationStart) {
        this.loaderService.show();
      } else if (
        event instanceof NavigationEnd ||
        event instanceof NavigationCancel ||
        event instanceof NavigationError
      ) {
        // Small delay to ensure smooth transition
        setTimeout(() => {
          this.loaderService.hide();
        }, 300);
      }
    });
  }

  ngAfterViewInit() {
    createIcons({ icons });
    // Expand group if current route matches a child
    this.menuItems.forEach(item => {
      if (item.type === 'group' && item.children) {
        const hasActiveChild = item.children.some((child: any) => this.isActiveRoute(child.link));
        if (hasActiveChild) {
          this.expandedGroups[item.title] = true;
          // Refresh icons after expansion
          setTimeout(() => createIcons({ icons }), 50);
        }
      }
    });
  }

  @HostListener('window:resize')
  onResize() {
    // Ferme automatiquement le menu mobile si on passe en mode desktop (>= 1280px)
    if (window.innerWidth >= 1280 && this.mobileMenuOpen) {
      this.mobileMenuOpen = false;
    }
  }

  setHover(value: boolean) {
    this.isHovered = value;
  }

  toggleSidebar() {
    this.isCollapsed = !this.isCollapsed;
  }

  toggleQuickSearch() {
    this.quickSearchOpen = !this.quickSearchOpen;
  }

  toggleNotifications() {
    this.notificationsOpen = !this.notificationsOpen;
  }

  toggleSwitchAccount() {
    this.switchAccountOpen = !this.switchAccountOpen;
  }


  toggleUserMenu() {
    this.userMenuOpen = !this.userMenuOpen;
  }

  toggleActivities() {
    this.activitiesOpen = !this.activitiesOpen;
  }


  toggleMobileMenu() {
    this.mobileMenuOpen = !this.mobileMenuOpen;
    setTimeout(() => createIcons({ icons }), 50);
  }

  navigateTo(path: string) {
    this.router.navigate([path]).then(success => {
      if (this.mobileMenuOpen) {
        this.mobileMenuOpen = false;
      }
    });
  }

  isActiveRoute(path: string): boolean {
    if (path === '/') {
      return this.router.url === '/';
    }
    return this.router.url.startsWith(path);
  }

  toggleGroup(groupTitle: string) {
    this.expandedGroups[groupTitle] = !this.expandedGroups[groupTitle];
    setTimeout(() => createIcons({ icons }), 50);
  }

  isGroupExpanded(groupTitle: string): boolean {
    return !!this.expandedGroups[groupTitle];
  }

  isGroupActive(item: any): boolean {
    if (item.type === 'group' && item.children) {
      return item.children.some((child: any) => this.isActiveRoute(child.link));
    }
    return false;
  }

  viewProfile() {
    this.userMenuOpen = false;
    this.router.navigate(['/profile']);
  }

  logout() {
    this.authService.logout();
    this.userMenuOpen = false;
    // Le service AuthService redirige automatiquement vers /login
  }
}

