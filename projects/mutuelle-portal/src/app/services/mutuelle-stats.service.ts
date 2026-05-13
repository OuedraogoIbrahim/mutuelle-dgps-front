import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, tap, map } from 'rxjs';
import { API_CONFIG } from '@mutuelle/core';
import { MutuelleStatsResponse, TransformedMutuelleStats } from '../models/mutuelle-stats.model';

const NOMS_MOIS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

@Injectable({
    providedIn: 'root'
})
export class MutuelleStatsService {
    private http = inject(HttpClient);
    private config = inject(API_CONFIG);
    private apiUrl = `${this.config.apiUrl}/mutuelles/dashboard/stats-mensuelles`;

    getMutuelleStats(annee?: number): Observable<TransformedMutuelleStats> {
        let params = new HttpParams();
        
        if (annee) {
            params = params.set('annee', annee.toString());
        }

        return this.http.get<MutuelleStatsResponse>(this.apiUrl, { params }).pipe(
            tap((response) => {
            }),
            map((response) => this.transformResponse(response))
        );
    }

    private transformResponse(response: MutuelleStatsResponse): TransformedMutuelleStats {
        const moisStats = response.moisStats;

        // Calculer les totaux et moyennes
        const totalCotisations = moisStats.reduce((sum, m) => sum + m.montantCotisations, 0);
        const totalAdhesions = moisStats.reduce((sum, m) => sum + m.montantAdhesions, 0);
        const totalRemboursementAPaye = moisStats.reduce((sum, m) => sum + m.montantRemboursementAPaye, 0);
        const totalRemboursementPaye = moisStats.reduce((sum, m) => sum + m.montantRemboursementPaye, 0);
        const totalBeneficiaires = moisStats.reduce((sum, m) => sum + m.totalBeneficiaires, 0);

        const montantMoyenCotisations = totalCotisations / 12;
        const montantMoyenAdhesions = totalAdhesions / 12;

        return {
            mutuelleId: response.mutuelleId,
            nomMutuelle: response.nomMutuelle,
            annee: response.annee,
            cotisations: {
                totalAnnee: totalCotisations,
                montantMoyen: montantMoyenCotisations,
                montantsParMois: moisStats.map((m, idx) => ({
                    mois: m.mois,
                    nomMois: NOMS_MOIS[idx],
                    montant: m.montantCotisations
                }))
            },
            adhesions: {
                totalAnnee: totalAdhesions,
                nombreAdhesionsAnnee: moisStats.reduce((sum, m) => sum + m.nombreNouvellAdhesions, 0),
                montantMoyenAdhesion: totalAdhesions > 0 ? totalAdhesions / 12 : 0,
                montantsParMois: moisStats.map((m, idx) => ({
                    mois: m.mois,
                    nomMois: NOMS_MOIS[idx],
                    montant: m.montantAdhesions,
                    nombre: m.nombreNouvellAdhesions
                }))
            },
            remboursements: {
                montantTotalARembouser: totalRemboursementAPaye,
                montantDejaRembourse: totalRemboursementPaye,
                montantRestantAPayer: totalRemboursementAPaye - totalRemboursementPaye,
                montantsParMois: moisStats.map((m, idx) => ({
                    mois: m.mois,
                    nomMois: NOMS_MOIS[idx],
                    aRembouser: m.montantRemboursementAPaye,
                    deja_rembourse: m.montantRemboursementPaye
                }))
            },
            beneficiaires: {
                totalAnnee: totalBeneficiaires,
                nombrePersonnesACharge: 0,
                nombreBeneficiairesAnnee: totalBeneficiaires,
                beneficiairesParMois: moisStats.map((m, idx) => ({
                    mois: m.mois,
                    nomMois: NOMS_MOIS[idx],
                    nombre: m.totalBeneficiaires
                }))
            }
        };
    }
}
