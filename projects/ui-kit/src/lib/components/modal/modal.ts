import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'lib-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      class="modal group bg-black/30 transition-[visibility,opacity] w-screen h-screen fixed left-0 top-0 overflow-y-auto z-[60] flex items-start justify-center py-8"
      [class.show]="isOpen"
      [class.invisible]="!isOpen"
      [class.opacity-0]="!isOpen"
      [class.visible]="isOpen"
      [class.opacity-100]="isOpen"
      (click)="close()"
    >
      <div
        class="relative mx-auto w-[95%] transition-transform group-[.show]:scale-100 scale-95 sm:w-[600px] lg:w-[700px] max-h-[90vh] overflow-y-auto"
        (click)="$event.stopPropagation()"
      >
        <div class="box bg-white p-5 rounded-md shadow-md dark:bg-darkmode-600">
           <ng-content></ng-content>
        </div>
      </div>
    </div>
  `
})
export class ModalComponent {
  @Input() isOpen = false;
  @Output() isOpenChange = new EventEmitter<boolean>();

  close() {
    this.isOpen = false;
    this.isOpenChange.emit(false);
  }
}
