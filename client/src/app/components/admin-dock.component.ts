import { Component, input, output } from '@angular/core';
import { IconComponent } from './icon.component';

export type AdminTab = 'orders' | 'menu' | 'tables';

@Component({
  selector: 'app-admin-dock',
  standalone: true,
  imports: [IconComponent],
  template: `
    <div class="fixed bottom-5 left-1/2 z-40 -translate-x-1/2 md:hidden">
      <div class="flex items-center gap-1 rounded-full border border-cream-300 bg-cream-50/95 p-1.5 shadow-lg backdrop-blur-md">
        <button
          type="button"
          (click)="tabChange.emit('orders')"
          class="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer"
          [class.bg-olive-700]="activeTab() === 'orders'"
          [class.text-cream-50]="activeTab() === 'orders'"
          [class.text-ink-600]="activeTab() !== 'orders'"
        >
          <app-icon name="bag" [size]="15" />
          <span>Orders</span>
        </button>
        <button
          type="button"
          (click)="tabChange.emit('menu')"
          class="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer"
          [class.bg-olive-700]="activeTab() === 'menu'"
          [class.text-cream-50]="activeTab() === 'menu'"
          [class.text-ink-600]="activeTab() !== 'menu'"
        >
          <app-icon name="utensils" [size]="15" />
          <span>Menu</span>
        </button>
        <button
          type="button"
          (click)="tabChange.emit('tables')"
          class="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer"
          [class.bg-olive-700]="activeTab() === 'tables'"
          [class.text-cream-50]="activeTab() === 'tables'"
          [class.text-ink-600]="activeTab() !== 'tables'"
        >
          <app-icon name="table" [size]="15" />
          <span>Tables</span>
        </button>
      </div>
    </div>
  `,
})
export class AdminDockComponent {
  readonly activeTab = input.required<AdminTab>();
  readonly tabChange = output<AdminTab>();
}
