import { Component, Input, HostBinding } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'button[libButton], a[libButton]',
  standalone: true,
  imports: [CommonModule],
  template: '<ng-content></ng-content>',
})
export class ButtonComponent {
  @Input() variant: 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'dark' | 'outline-secondary' = 'primary';
  @Input() size: 'sm' | 'md' | 'lg' = 'md';

  @HostBinding('class')
  get classes() {
    const base = 'transition duration-200 border shadow-sm inline-flex items-center justify-center rounded-md font-medium cursor-pointer focus:ring-4 focus:ring-opacity-20 focus-visible:outline-none dark:focus:ring-opacity-50 [&:hover:not(:disabled)]:bg-opacity-90 [&:hover:not(:disabled)]:border-opacity-90 [&:not(button)]:text-center disabled:opacity-70 disabled:cursor-not-allowed';

    const variants: Record<string, string> = {
      primary: 'bg-primary border-primary text-white dark:border-primary focus:ring-primary dark:focus:ring-slate-700',
      secondary: 'bg-secondary/70 border-secondary/70 text-slate-500 dark:border-darkmode-400 dark:bg-darkmode-400 dark:text-slate-300 focus:ring-slate-200',
      success: 'bg-success border-success text-white dark:border-success focus:ring-success',
      warning: 'bg-warning border-warning text-slate-900 dark:border-warning focus:ring-warning',
      danger: 'bg-danger border-danger text-white dark:border-danger focus:ring-danger',
      dark: 'bg-dark border-dark text-white dark:bg-darkmode-800 dark:border-transparent dark:text-slate-300 focus:ring-dark',
      'outline-secondary': 'bg-transparent border-secondary text-slate-500 dark:border-darkmode-100/40 dark:text-slate-300 focus:ring-slate-200'
    };

    const sizes = {
      sm: 'py-1.5 px-2 text-xs',
      md: 'py-2 px-3 text-sm',
      lg: 'py-2.5 px-4 text-base'
    };

    return `${base} ${variants[this.variant] || variants['primary']} ${sizes[this.size] || sizes['md']}`;
  }
}
