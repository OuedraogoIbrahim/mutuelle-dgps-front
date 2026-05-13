import { Component, OnInit, OnDestroy, ChangeDetectorRef, ChangeDetectionStrategy, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService, Toast } from '../services/notification.service';
import { Subscription } from 'rxjs';
import { createIcons, icons } from 'lucide';

@Component({
  selector: 'ui-toast-container',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="fixed top-4 right-4 z-[100000] space-y-2">
      @for (toast of toasts; track toast.id) {
        <div 
          class="min-w-80 rounded-lg shadow-lg p-4 flex items-start gap-3 animate-slide-in border"
          [ngClass]="{
            'bg-green-50 border-green-200 text-green-800': toast.type === 'success',
            'bg-red-50 border-red-200 text-red-800': toast.type === 'error',
            'bg-yellow-50 border-yellow-200 text-yellow-800': toast.type === 'warning',
            'bg-blue-50 border-blue-200 text-blue-800': toast.type === 'info',
            'bg-slate-50 border-slate-200 text-slate-800': !toast.type || (toast.type !== 'success' && toast.type !== 'error' && toast.type !== 'warning' && toast.type !== 'info')
          }">
          <i [attr.data-lucide]="getIcon(toast.type)" class="w-5 h-5 flex-shrink-0"></i>
          <div class="flex-1">
            <p class="text-sm font-medium">{{ toast.message }}</p>
          </div>
          <button (click)="removeToast(toast.id)" class="flex-shrink-0 hover:opacity-70">
            <i data-lucide="x" class="w-4 h-4"></i>
          </button>
        </div>
      }
    </div>
  `,
  styles: [`
    @keyframes slide-in {
      from {
        transform: translateX(100%);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }
    .animate-slide-in {
      animation: slide-in 0.3s ease-out;
    }
  `]
})
export class ToastContainerComponent implements OnInit, OnDestroy, AfterViewChecked {
  toasts: Toast[] = [];
  private subscription?: Subscription;
  private timeouts = new Map<number, any>();

  constructor(
    private notificationService: NotificationService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit() {
    this.subscription = this.notificationService.toasts$.subscribe(toast => {
      this.toasts.push(toast);
      this.cdr.detectChanges();

      if (toast.duration && toast.duration > 0) {
        const timeout = setTimeout(() => {
          this.removeToast(toast.id);
        }, toast.duration);
        this.timeouts.set(toast.id, timeout);
      }
    });
  }

  ngAfterViewChecked() {
    createIcons({ icons });
  }

  ngOnDestroy() {
    this.subscription?.unsubscribe();
    this.timeouts.forEach(timeout => clearTimeout(timeout));
  }

  removeToast(id: number) {
    this.toasts = this.toasts.filter(t => t.id !== id);
    this.cdr.detectChanges();
    const timeout = this.timeouts.get(id);
    if (timeout) {
      clearTimeout(timeout);
      this.timeouts.delete(id);
    }
  }

  getToastClass(type: Toast['type']): string {
    const baseClasses = 'border';
    switch (type) {
      case 'success':
        return `${baseClasses} bg-green-50 border-green-200 text-green-800`;
      case 'error':
        return `${baseClasses} bg-red-50 border-red-200 text-red-800`;
      case 'warning':
        return `${baseClasses} bg-yellow-50 border-yellow-200 text-yellow-800`;
      case 'info':
        return `${baseClasses} bg-blue-50 border-blue-200 text-blue-800`;
      default:
        return `${baseClasses} bg-slate-50 border-slate-200 text-slate-800`;
    }
  }

  getIcon(type: Toast['type']): string {
    switch (type) {
      case 'success':
        return 'check-circle';
      case 'error':
        return 'alert-circle';
      case 'warning':
        return 'alert-triangle';
      case 'info':
        return 'info';
      default:
        return 'bell';
    }
  }
}
