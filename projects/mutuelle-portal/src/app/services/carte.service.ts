import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
    providedIn: 'root',
})
export class CarteService {
    private http = inject(HttpClient);
    private apiUrl = environment.apiUrl;

    /**
     * Génère la carte d'un bénéficiaire (adhérent ou personne à charge)
     * @param beneficiaireId ID du bénéficiaire
     * @param type Type de bénéficiaire ('adherent' ou 'personne_a_charge')
     * @returns Observable<Blob> Le PDF de la carte
     */
    generateCard(beneficiaireId: string, type: 'adherent' | 'personne_a_charge'): Observable<Blob> {
        const endpoint = type === 'adherent' 
            ? `${this.apiUrl}/carte-beneficiaire/adherent/${beneficiaireId}`
            : `${this.apiUrl}/carte-beneficiaire/personne-a-charge/${beneficiaireId}`;

        return this.http.get(endpoint, {
            responseType: 'blob',
            headers: new HttpHeaders({
                'Accept': 'application/pdf'
            })
        });
    }

    /**
     * Télécharge le PDF de la carte
     * @param blob Le blob PDF
     * @param filename Nom du fichier
     */
    downloadPdf(blob: Blob, filename: string): void {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
    }

    /**
     * Ouvre le PDF dans un nouvel onglet
     * @param blob Le blob PDF
     */
    openPdfInNewTab(blob: Blob): void {
        const url = window.URL.createObjectURL(blob);
        window.open(url, '_blank');
    }
}
