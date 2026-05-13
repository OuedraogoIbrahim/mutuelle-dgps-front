import { Component, OnInit, inject, AfterViewInit } from '@angular/core';
import { Router, RouterOutlet, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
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

    // UI State
    userMenuOpen = false;
    mobileMenuOpen = false;

    menuItems: any[] = [
        { type: 'divider', title: 'MENU' },
        {
            title: 'Tableau de bord',
            icon: 'layout-dashboard',
            link: '/dashboard',
            type: 'item'
        },
        {
            title: 'Actes Médicaux',
            icon: 'file-text',
            link: '/actes-medicaux',
            type: 'item'
        },
        {
            title: 'Factures',
            icon: 'file-check',
            link: '/bordereaux',
            type: 'item'
        },
        {
            title: 'Conventions-Mutuelles Sociales',
            icon: 'file-signature',
            link: '/conventions',
            type: 'item'
        },
        {
            title: 'Conventions-Unions',
            icon: 'handshake',
            link: '/conventions-union',
            type: 'item'
        },
        {
            title: 'Paramètres',
            icon: 'settings',
            link: '/parametres',
            type: 'item'
        }
    ];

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
