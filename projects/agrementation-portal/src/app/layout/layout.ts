import { Component, OnInit, inject, AfterViewInit, computed } from '@angular/core';
import { Router, RouterOutlet, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { AuthService } from '../services/auth.service';
import { createIcons, icons } from 'lucide';

@Component({
    selector: 'app-layout',
    standalone: true,
    imports: [RouterModule, CommonModule],
    templateUrl: './layout.html',
    styleUrl: './layout.css',
})
export class Layout implements OnInit, AfterViewInit {
    private router = inject(Router);
    private authService = inject(AuthService);

    currentUser$ = this.authService.currentUser$;
    
    // Convertir l'observable en signal pour réactivité
    currentUserSignal = toSignal(this.authService.currentUser$);

    // UI State
    userMenuOpen = false;
    mobileMenuOpen = false;

    // Menu items basés sur le rôle
    menuItems = computed(() => {
        const currentUser = this.currentUserSignal();
        const role = currentUser?.role?.nom;

        const commonMenu = [
            { type: 'divider', title: 'REGISTRE' },
            {
                title: 'RNIMS',
                icon: 'book-open',
                link: '/rims',
                type: 'item'
            }
        ];

        if (role === 'SECRETARIAT_COTEMS') {
            return [
                { type: 'divider', title: 'MENU SECRÉTARIAT' },
                {
                    title: 'Tableau de bord',
                    icon: 'layout-dashboard',
                    link: '/dashboard',
                    type: 'item'
                },
                {
                    title: 'Demandes d\'Agrément',
                    icon: 'file-check-2',
                    link: '/demandes-agrement',
                    type: 'item'
                },
                ...commonMenu
            ];
        } else if (role === 'UTILISATEUR_COTEMS') {
            return [
                { type: 'divider', title: 'MES DOSSIERS' },
                {
                    title: 'Liste des dossiers',
                    icon: 'folder-open',
                    link: '/mes-dossiers',
                    type: 'item'
                },
                ...commonMenu
            ];
        } else if (role === 'VALIDATEUR_AGREMENT') {
            return [
                { type: 'divider', title: 'VALIDATION' },
                {
                    title: 'Demandes à valider',
                    icon: 'shield-check',
                    link: '/validation-demandes',
                    type: 'item'
                },
                ...commonMenu
            ];
        }

        return commonMenu;
    });

    ngOnInit() {
        // Initialize layout
    }

    ngAfterViewInit() {
        createIcons({ icons });
    }

    toggleUserMenu() {
        this.userMenuOpen = !this.userMenuOpen;
    }

    toggleMobileMenu() {
        this.mobileMenuOpen = !this.mobileMenuOpen;
    }

    logout() {
        this.authService.logout();
        this.router.navigate(['/login']);
    }
}
