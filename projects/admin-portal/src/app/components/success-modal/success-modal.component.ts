import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-success-modal',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './success-modal.component.html',
    styleUrls: ['./success-modal.component.css']
})
export class SuccessModalComponent {
    @Input() show = false;
    @Input() message = '';
    @Input() title = 'Succès';
    @Output() close = new EventEmitter<void>();

    onClose() {
        this.close.emit();
    }

    onBackdropClick(event: MouseEvent) {
        if ((event.target as HTMLElement).classList.contains('modal-backdrop')) {
            this.onClose();
        }
    }
}
