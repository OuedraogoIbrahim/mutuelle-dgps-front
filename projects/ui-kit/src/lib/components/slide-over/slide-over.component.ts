import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'ui-slide-over',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="relative z-50" [class.invisible]="!isOpen" aria-labelledby="slide-over-title" role="dialog" aria-modal="true">
      <!-- Backdrop -->
      <div 
        class="fixed inset-0 bg-slate-500 bg-opacity-75 transition-opacity duration-300 ease-in-out" 
        [class.opacity-0]="!isOpen"
        [class.opacity-100]="isOpen"
        (click)="close()"
        aria-hidden="true">
      </div>

      <div class="fixed inset-0 overflow-hidden pointer-events-none">
        <div class="absolute inset-0 overflow-hidden">
          <div class="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
            <!-- Panel -->
            <div 
              class="pointer-events-auto w-screen max-w-md transform transition ease-in-out duration-300 sm:duration-500" 
              [class.translate-x-full]="!isOpen"
              [class.translate-x-0]="isOpen">
              
              <div class="flex h-full flex-col overflow-y-scroll bg-white shadow-xl">
                <!-- Header -->
                <div class="px-4 py-6 sm:px-6 border-b border-slate-200">
                  <div class="flex items-start justify-between">
                    <h2 class="text-xl font-semibold leading-6 text-slate-900" id="slide-over-title">
                      {{ title }}
                    </h2>
                    <div class="ml-3 flex h-7 items-center">
                      <button type="button" class="relative rounded-md bg-white text-slate-400 hover:text-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2" (click)="close()">
                        <span class="absolute -inset-2.5"></span>
                        <span class="sr-only">Fermer</span>
                        <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>

                <!-- Body -->
                <div class="relative flex-1 px-4 py-6 sm:px-6">
                  <ng-content></ng-content>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class SlideOverComponent {
  @Input() isOpen = false;
  @Input() title = '';
  @Output() isOpenChange = new EventEmitter<boolean>();
  @Output() closed = new EventEmitter<void>();


  close() {
    this.isOpen = false;
    this.isOpenChange.emit(false);
    this.closed.emit();
  }
}
