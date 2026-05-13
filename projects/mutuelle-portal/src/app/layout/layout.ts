import { Component, OnInit, inject, AfterViewInit } from '@angular/core';
import { Router, RouterOutlet, RouterModule, NavigationStart, NavigationEnd, NavigationCancel, NavigationError } from '@angular/router';
import { CommonModule } from '@angular/common';
import { LoaderService, ToastContainerComponent } from 'ui-kit';
import { BreadcrumbComponent } from '../components/breadcrumb/breadcrumb';
import { createIcons, icons } from 'lucide';
import { AuthService } from '../services/auth.service';

@Component({
    selector: 'app-layout',
    standalone: true,
    imports: [RouterOutlet, RouterModule, CommonModule, BreadcrumbComponent, ToastContainerComponent],
    templateUrl: './layout.html',
    styleUrl: './layout.css',
})
export class Layout implements OnInit, AfterViewInit {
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

    menuItems: any[] = [
        { type: 'divider', title: 'GESTION' },
        {
            title: 'Tableau de bord',
            icon: 'layout-dashboard',
            link: '/dashboard',
            type: 'item'
        },
        {
            title: 'Statistiques/Reporting',
            icon: 'bar-chart-2',
            link: '/statistiques',
            type: 'item'
        },
        {
            title: 'Demande d\'agrément',
            icon: 'file-check-2',
            link: '/demande-agrement',
            type: 'item'
        },
        {
            title: 'Adhérents',
            icon: 'users',
            link: '/adherents',
            type: 'item'
        },
        {
            title: 'Parrains',
            icon: 'user-plus',
            link: '/parrains',
            type: 'item'
        },
        {
            title: 'Personnes à charge',
            icon: 'users-round',
            link: '/personnes-a-charge',
            type: 'item'
        },

        {
            title: 'Lieux de résidence',
            icon: 'map-pin',
            link: '/localites',
            type: 'item'
        },
        {
            title: 'Types d\'adhésion',
            icon: 'settings',
            link: '/systemes-adhesion',
            type: 'item'
        },
        {
            title: 'Actualités',
            icon: 'newspaper',
            link: '/actualites',
            type: 'item'
        },
        {
            title: 'Cotisations',
            icon: 'credit-card',
            type: 'submenu',
            expanded: false,
            children: [
                {
                    title: 'Parrains',
                    icon: 'users',
                    link: '/cotisations/parrains',
                    type: 'item'
                },
                {
                    title: 'Bénéficiaires',
                    icon: 'user',
                    link: '/cotisations',
                    type: 'item'
                }
            ]
        },
        {
            title: 'Comptabilité',
            icon: 'book-open',
            type: 'submenu',
            expanded: false,
            children: [
                {
                    title: 'Opérations',
                    icon: 'list',
                    link: '/comptabilite',
                    type: 'item'
                },
                {
                    title: 'Natures d\'opération',
                    icon: 'layers',
                    link: '/comptabilite/natures',
                    type: 'item'
                }
            ]
        },
        {
            title: 'Intermutualité',
            icon: 'handshake',
            type: 'submenu',
            expanded: false,
            children: [
                {
                    title: 'Conventions',
                    icon: 'file-signature',
                    link: '/intermutualite/conventions',
                    type: 'item'
                },
                {
                    title: 'Actes Médicaux (Bénéficiaire)',
                    icon: 'stethoscope',
                    link: '/intermutualite/actes-beneficiaire',
                    type: 'item'
                },
                {
                    title: 'Actes Médicaux (Prestataire)',
                    icon: 'stethoscope',
                    link: '/intermutualite/actes-prestataire',
                    type: 'item'
                },
                {
                    title: 'Factures (Prestataire)',
                    icon: 'file-text',
                    link: '/intermutualite/bordereaux-prestataire',
                    type: 'item'
                },
                {
                    title: 'Factures (Bénéficiaire)',
                    icon: 'file-text',
                    link: '/intermutualite/bordereaux-beneficiaire',
                    type: 'item'
                }
            ]
        },
        {
            title: 'Actes de soins',
            icon: 'file-plus',
            link: '/actes-medicaux',
            type: 'item'
        },
        {
            title: 'Factures',
            icon: 'file-text',
            link: '/bordereaux',
            type: 'item'
        },
        {
            title: 'Conventions',
            icon: 'file-signature',
            link: '/conventions',
            type: 'item'
        },
        
        { type: 'divider', title: 'PRESTATIONS DE SOINS' },
        {
            title: 'Types de Soins',
            icon: 'stethoscope',
            link: '/types-soins',
            type: 'item'
        },
        {
            title: 'Prestations',
            icon: 'clipboard-list',
            link: '/prestations',
            type: 'item'
        },
        {
            title: 'Soins complémentaires',
            icon: 'package',
            link: '/packs-soins',
            type: 'item'
        },
        {
            title: 'Centres de Santé',
            icon: 'building-2',
            type: 'submenu',
            expanded: false,
            children: [
                {
                    title: 'Mes centres',
                    icon: 'list',
                    link: '/centres-sante',
                    type: 'item'
                },
                {
                    title: 'S\'associer à des centres',
                    icon: 'link',
                    link: '/centres-sante/associer',
                    type: 'item'
                }
            ]
        },
        {
            title: 'Conventions',
            icon: 'file-signature',
            link: '/conventions',
            type: 'item'
        },

        { type: 'divider', title: 'CONFIGURATION' },
        {
            title: 'Paramètres',
            icon: 'settings',
            link: '/parametres',
            type: 'item'
        }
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
                setTimeout(() => {
                    this.loaderService.hide();
                }, 300);
            }
        });
    }

    ngAfterViewInit() {
        createIcons({ icons });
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
    }

    toggleSubmenu(item: any) {
        item.expanded = !item.expanded;
    }

    openProfile() {
        this.userMenuOpen = false;
        this.router.navigate(['/profile']);
    }

    viewProfile() {
        this.userMenuOpen = false;
        this.router.navigate(['/settings']);
    }

    logout() {
        this.authService.logout();
        this.userMenuOpen = false;
        this.router.navigate(['/login']);
    }
}
