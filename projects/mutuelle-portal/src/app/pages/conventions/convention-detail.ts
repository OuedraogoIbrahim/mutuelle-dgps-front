import { Component, OnInit, inject, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NotificationService } from 'ui-kit';
import { ConventionService, Convention } from '../../services/convention.service';
import { createIcons, icons } from 'lucide';

@Component({
    selector: 'app-convention-detail',
    standalone: true,
    imports: [CommonModule, RouterLink],
    templateUrl: './convention-detail.html'
})
export class ConventionDetailComponent implements OnInit, AfterViewInit {
    private conventionService = inject(ConventionService);
    private notificationService = inject(NotificationService);
    private route = inject(ActivatedRoute);
    private router = inject(Router);

    convention: Convention | null = null;
    loading = true;
    conventionId: string | null = null;

    ngOnInit() {
        this.conventionId = this.route.snapshot.paramMap.get('id');
        if (this.conventionId) {
            this.loadConvention();
        }
    }

    ngAfterViewInit() {
        createIcons({ icons });
    }

    loadConvention() {
        if (!this.conventionId) return;

        this.loading = true;
        this.conventionService.getConventionById(this.conventionId).subscribe({
            next: (data: Convention) => {
                this.convention = data;
                this.loading = false;
                setTimeout(() => createIcons({ icons }), 100);
            },
            error: (err: any) => {
                this.notificationService.error('Erreur lors du chargement de la convention');
                this.router.navigate(['/conventions']);
            }
        });
    }

    formatDate(date: string): string {
        if (!date) return '-';
        return new Date(date).toLocaleDateString('fr-FR', { 
            day: 'numeric', 
            month: 'long', 
            year: 'numeric' 
        });
    }

    downloadFile() {
        if (!this.conventionId) return;
        
        this.conventionService.downloadConventionFile(this.conventionId).subscribe({
            next: (blob) => {
                const url = window.URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.setAttribute('download', `convention_${this.conventionId}.pdf`);
                document.body.appendChild(link);
                link.click();
                link.remove();
                window.URL.revokeObjectURL(url);
            },
            error: (err) => {
                this.notificationService.error('Erreur lors du téléchargement du fichier');
            }
        });
    }
}
