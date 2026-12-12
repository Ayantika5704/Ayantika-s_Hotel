import { Component, input, output } from '@angular/core';
import { Table } from '../core/models';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-table-card',
  standalone: true,
  imports: [IconComponent],
  template: `
    <article
      class="card group overflow-hidden transition-all duration-300"
      [class.hover:border-olive-600]="table().status === 'available'"
      [class.hover:-translate-y-0.5]="table().status === 'available'"
      [class.opacity-80]="table().status === 'reserved'"
    >
      <div class="relative aspect-[16/10] overflow-hidden bg-cream-100">
        <img
          [src]="table().image || '/images/table-banquette.jpg'"
          [alt]="'Table ' + table().tableNumber"
          loading="lazy"
          class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div class="absolute top-3 left-3">
          <span class="rounded-full bg-cream-50/92 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-900 border border-cream-300 backdrop-blur-xs">
            Floor {{ table().floor }}
          </span>
        </div>

        <div class="absolute top-3 right-3">
          @if (table().status === 'available') {
            <span class="inline-flex items-center gap-1.5 rounded-full bg-sage-100/95 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-sage-600 border border-sage-600/25">
              <span class="h-1.5 w-1.5 rounded-full bg-sage-600"></span>
              Available
            </span>
          } @else {
            <span class="inline-flex items-center gap-1.5 rounded-full bg-amber-100/95 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-amber-600 border border-amber-600/25">
              <span class="h-1.5 w-1.5 rounded-full bg-amber-600"></span>
              Reserved
            </span>
          }
        </div>
      </div>

      <div class="p-5 flex items-center justify-between gap-4">
        <div>
          <h3 class="font-serif text-2xl font-medium text-ink-900">
            Table {{ table().tableNumber }}
          </h3>
          <p class="mt-1 flex items-center gap-1.5 text-sm text-ink-600">
            <app-icon name="user" [size]="15" className="text-olive-700" />
            <span>Seats up to {{ table().capacity }} guests</span>
          </p>
        </div>

        <button
          type="button"
          [disabled]="table().status === 'reserved'"
          (click)="reserve.emit(table())"
          class="btn-primary text-xs px-4 py-2"
        >
          {{ table().status === 'available' ? 'Reserve' : 'Booked' }}
        </button>
      </div>
    </article>
  `,
})
export class TableCardComponent {
  readonly table = input.required<Table>();
  readonly reserve = output<Table>();
}
