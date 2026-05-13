import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'formatAmount',
  standalone: true
})
export class FormatAmountPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    if (value === null || value === undefined) {
      return '0';
    }

    // Convertir en nombre si chaîne
    const num = typeof value === 'string' ? parseFloat(value) : value;
    
    // Arrondir à 2 décimales
    const rounded = Math.round(num * 100) / 100;
    
    // Formater avec espaces tous les 3 chiffres
    const parts = rounded.toString().split('.');
    const integerPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    const decimalPart = parts[1] || '00';
    
    return `${integerPart},${decimalPart}`;
  }
}
