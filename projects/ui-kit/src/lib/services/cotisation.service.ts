import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { API_CONFIG } from '../config/api-config.token';
import { PaiementSoinDTO } from '../models/cotisation.models';

// Mock data for cotisations
const MOCK_COTISATIONS = [
  {
    id: 'cot-001',
    adhesionId: 'adhs-001',
    packId: 'pack-001',
    personneId: 'adh-001',
    isAdherent: true,
    annee: 2025,
    montant: 8000,
    datePaiement: '2025-07-05',
    transactionId: 'TXN001',
    statut: 'PAYEE'
  },
  {
    id: 'cot-002',
    adhesionId: 'adhs-001',
    packId: 'pack-001',
    personneId: 'adh-001',
    isAdherent: true,
    annee: 2025,
    montant: 8000,
    datePaiement: '2025-08-03',
    transactionId: 'TXN002',
    statut: 'PAYEE'
  },
  {
    id: 'cot-003',
    adhesionId: 'adhs-001',
    packId: 'pack-001',
    personneId: 'adh-001',
    isAdherent: true,
    annee: 2025,
    montant: 8000,
    datePaiement: null,
    transactionId: '',
    statut: 'DUE'
  },
  {
    id: 'cot-004',
    adhesionId: 'adhs-002',
    packId: 'pack-002',
    personneId: 'adh-002',
    isAdherent: true,
    annee: 2025,
    montant: 15000,
    datePaiement: '2025-07-10',
    transactionId: 'TXN003',
    statut: 'PAYEE'
  },
  {
    id: 'cot-005',
    adhesionId: 'adhs-002',
    packId: 'pack-002',
    personneId: 'adh-002',
    isAdherent: true,
    annee: 2025,
    montant: 15000,
    datePaiement: '2025-08-08',
    transactionId: 'TXN004',
    statut: 'PAYEE'
  },
  {
    id: 'cot-006',
    adhesionId: 'adhs-002',
    packId: 'pack-002',
    personneId: 'adh-002',
    isAdherent: true,
    annee: 2025,
    montant: 15000,
    datePaiement: '2025-09-05',
    transactionId: 'TXN005',
    statut: 'PAYEE_PARTIELLEMENT'
  },
  {
    id: 'cot-007',
    adhesionId: 'adhs-002',
    packId: 'pack-002',
    personneId: 'adh-002',
    isAdherent: true,
    annee: 2025,
    montant: 15000,
    datePaiement: null,
    transactionId: '',
    statut: 'EN_RETARD'
  },
  {
    id: 'cot-008',
    adhesionId: 'adhs-003',
    packId: 'pack-001',
    personneId: 'adh-003',
    isAdherent: true,
    annee: 2025,
    montant: 5000,
    datePaiement: '2025-07-15',
    transactionId: 'TXN006',
    statut: 'PAYEE'
  },
  {
    id: 'cot-009',
    adhesionId: 'adhs-003',
    packId: 'pack-001',
    personneId: 'adh-003',
    isAdherent: true,
    annee: 2025,
    montant: 5000,
    datePaiement: '2025-08-12',
    transactionId: 'TXN007',
    statut: 'PAYEE'
  },
  {
    id: 'cot-010',
    adhesionId: 'adhs-003',
    packId: 'pack-001',
    personneId: 'adh-003',
    isAdherent: true,
    annee: 2025,
    montant: 5000,
    datePaiement: null,
    transactionId: '',
    statut: 'DUE'
  }
];

@Injectable({
    providedIn: 'root'
})
export class CotisationService {
    private http = inject(HttpClient);
    private config = inject(API_CONFIG);

    private apiUrl = `${this.config.apiUrl}/cotisations`;

    /**
     * POST /api/v1/adhesion/cotisation/payer
     * Enregistre un paiement de cotisation (mock)
     */
    enregistrerPaiement(paiement: PaiementSoinDTO): Observable<string> {
        // Mock implementation - add to MOCK_COTISATIONS
        console.log('Mock: enregistrerPaiement called with:', paiement);
        
        const nouvelleCotisation = {
            id: `cot-${Date.now()}`,
            adhesionId: paiement.adhesionId,
            packId: paiement.packId,
            personneId: paiement.personneId,
            isAdherent: paiement.isAdherent,
            annee: paiement.annee,
            montant: 8000, // Default amount
            datePaiement: new Date().toISOString().split('T')[0],
            transactionId: paiement.transactionId,
            statut: 'PAYEE'
        };
        
        // Add to mock data
        MOCK_COTISATIONS.push(nouvelleCotisation);
        console.log('New cotisation added:', nouvelleCotisation);
        
        return of(`Paiement de cotisation enregistré avec succès pour l'année ${paiement.annee}`);
    }

    /**
     * GET - Récupère toutes les cotisations (mock)
     */
    getAll(): Observable<any[]> {
        return of(MOCK_COTISATIONS);
    }

    /**
     * GET - Récupère les cotisations d'une adhésion
     */
    getByAdhesion(adhesionId: string): Observable<any[]> {
        return of(MOCK_COTISATIONS.filter(c => c.adhesionId === adhesionId));
    }
}
