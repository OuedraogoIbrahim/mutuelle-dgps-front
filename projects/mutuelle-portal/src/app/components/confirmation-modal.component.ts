import { Component, EventEmitter, Input, Output, AfterViewInit, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { createIcons, icons } from 'lucide';

@Component({
    selector: 'app-confirmation-modal',
    standalone: true,
    imports: [CommonModule],
    template: `
        @if (isOpen) {
            <!-- Backdrop -->
            <div 
                class="fixed inset-0 bg-black bg-opacity-50 z-50 transition-opacity"
                (click)="cancel()">
            </div>

            <!-- Modal -->
            <div class="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
                <div 
                    class="bg-white rounded-lg shadow-xl max-w-md w-full pointer-events-auto transform transition-all"
                    (click)="$event.stopPropagation()">
                    
                    <!-- Header -->
                    <div class="flex items-start gap-4 p-6 pb-4">
                        <div class="flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center"
                             [ngClass]="iconBgClass">
                            <i [attr.data-lucide]="icon" class="w-6 h-6" [ngClass]="iconColorClass"></i>
                        </div>
                        <div class="flex-1 min-w-0">
                            <h3 class="text-lg font-semibold text-slate-900">{{ title }}</h3>
                            <p class="mt-2 text-sm text-slate-600">{{ message }}</p>
                        </div>
                    </div>

                    <!-- Actions -->
                    <div class="flex items-center justify-end gap-3 px-6 py-4 bg-slate-50 rounded-b-lg">
                        <button 
                            type="button"
                            (click)="cancel()"
                            class="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 font-medium hover:bg-white transition-colors"
                            [disabled]="loading">
                            {{ cancelText }}
                        </button>
                        <button 
                            type="button"
                            (click)="confirm()"
                            class="px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                            [ngClass]="confirmButtonClass"
                            [disabled]="loading">
                            @if (loading) {
                                <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                            }
                            <span>{{ confirmText }}</span>
                        </button>
                    </div>
                </div>
            </div>
        }
    `
})
export class ConfirmationModalComponent implements AfterViewInit, OnChanges {
    @Input() isOpen = false;
    @Input() title = 'Confirmation';
    @Input() message = 'Êtes-vous sûr de vouloir continuer ?';
    @Input() confirmText = 'Confirmer';
    @Input() cancelText = 'Annuler';
    @Input() type: 'danger' | 'warning' | 'info' = 'danger';
    @Input() loading = false;
    
    @Output() confirmed = new EventEmitter<void>();
    @Output() cancelled = new EventEmitter<void>();

    ngAfterViewInit() {
        createIcons({ icons });
        
        // Réinitialiser les icônes quand le modal s'ouvre
        setTimeout(() => {
            if (this.isOpen) {
                createIcons({ icons });
            }
        }, 0);
    }

    ngOnChanges() {
        if (this.isOpen) {
            setTimeout(() => createIcons({ icons }), 0);
        }
    }

    get icon(): string {
        switch (this.type) {
            case 'danger':
                return 'alert-triangle';
            case 'warning':
                return 'alert-circle';
            case 'info':
                return 'info';
            default:
                return 'alert-triangle';
        }
    }

    get iconBgClass(): string {
        switch (this.type) {
            case 'danger':
                return 'bg-red-100';
            case 'warning':
                return 'bg-orange-100';
            case 'info':
                return 'bg-blue-100';
            default:
                return 'bg-red-100';
        }
    }

    get iconColorClass(): string {
        switch (this.type) {
            case 'danger':
                return 'text-red-600';
            case 'warning':
                return 'text-orange-600';
            case 'info':
                return 'text-blue-600';
            default:
                return 'text-red-600';
        }
    }

    get confirmButtonClass(): string {
        switch (this.type) {
            case 'danger':
                return 'bg-red-600 text-white hover:bg-red-700';
            case 'warning':
                return 'bg-orange-600 text-white hover:bg-orange-700';
            case 'info':
                return 'bg-blue-600 text-white hover:bg-blue-700';
            default:
                return 'bg-red-600 text-white hover:bg-red-700';
        }
    }

    confirm() {
        if (!this.loading) {
            this.confirmed.emit();
        }
    }

    cancel() {
        if (!this.loading) {
            this.cancelled.emit();
        }
    }
}
